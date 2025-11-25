using Azure;
using Azure.Search.Documents;
using Azure.Search.Documents.Models;
using ChatBotAPI.Models;
using Microsoft.Extensions.Options;
using System.Text.Json;
using Azure.AI.OpenAI;
using OpenAI.Chat;

namespace ChatBotAPI.Services;

/// <summary>
/// Generates responses using Azure Cognitive Search for retrieval and Azure OpenAI for generation (RAG pattern).
/// </summary>
public class AzureResponseGenerator : IResponseGenerator
{
    private readonly SearchClient _searchClient;
    private readonly AzureOpenAIClient _openAIClient;
    private readonly AzureSearchConfig _searchConfig;
    private readonly AzureOpenAIConfig _openAIConfig;
    private readonly ILogger<AzureResponseGenerator> _logger;

    public AzureResponseGenerator(
        IOptions<AzureSearchConfig> searchConfig,
        IOptions<AzureOpenAIConfig> openAIConfig,
        ILogger<AzureResponseGenerator> logger)
    {
        _searchConfig = searchConfig.Value;
        _openAIConfig = openAIConfig.Value;
        _logger = logger;

        // Initialize Azure Search client
        var searchCredential = new AzureKeyCredential(_searchConfig.ApiKey);
        _searchClient = new SearchClient(
            new Uri(_searchConfig.Endpoint),
            _searchConfig.IndexName,
            searchCredential);

        // Initialize Azure OpenAI client
        var openAICredential = new AzureKeyCredential(_openAIConfig.ApiKey);
        _openAIClient = new AzureOpenAIClient(
            new Uri(_openAIConfig.Endpoint),
            openAICredential);

        _logger.LogInformation("AzureResponseGenerator initialized with search endpoint: {SearchEndpoint}, index: {IndexName}", 
            _searchConfig.Endpoint, _searchConfig.IndexName);
    }

    public async Task<ChatResponse> GenerateResponseAsync(string userMessage, string tenantId)
    {
        try
        {
            _logger.LogInformation("Starting response generation for tenant: {TenantId}, message length: {Length}", 
                tenantId, userMessage.Length);

            // Step 1: Extract key search terms from the user's query
            var searchQuery = await ExtractSearchTermsAsync(userMessage);
            _logger.LogInformation("Extracted search terms: '{SearchQuery}' from original query: '{OriginalQuery}'", 
                searchQuery, userMessage);

            // Step 2: Query Azure Search to retrieve relevant documents
            var searchResults = await SearchDocumentsAsync(searchQuery, tenantId);

            if (!searchResults.Any())
            {
                _logger.LogWarning("No search results found for tenant: {TenantId}", tenantId);
                return CreateNoResultsResponse();
            }

            _logger.LogInformation("Retrieved {Count} search results for tenant: {TenantId}", 
                searchResults.Count, tenantId);

            // Step 3: Generate response using Azure OpenAI with retrieved context
            var structuredResponse = await GenerateAIResponseAsync(userMessage, searchResults);

            // Step 4: Build final response with footnotes
            var response = BuildChatResponse(structuredResponse, searchResults);

            _logger.LogInformation("Successfully generated response for tenant: {TenantId}, sources: {SourceCount}", 
                tenantId, response.Footnotes.Count);

            return response;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error generating response for tenant: {TenantId}", tenantId);
            throw;
        }
    }

    /// <summary>
    /// Extracts key search terms from a natural language query using Azure OpenAI.
    /// Removes common words and conversational language to focus on the important terms.
    /// </summary>
    private async Task<string> ExtractSearchTermsAsync(string userQuery)
    {
        try
        {
            // Use extraction model if specified, otherwise use main deployment model
            var modelDeploymentName = !string.IsNullOrWhiteSpace(_openAIConfig.ExtractionModelDeploymentName)
                ? _openAIConfig.ExtractionModelDeploymentName
                : _openAIConfig.DeploymentName;

            var chatClient = _openAIClient.GetChatClient(modelDeploymentName);

            _logger.LogInformation("Using model '{ModelName}' for search term extraction", modelDeploymentName);

            var extractionPrompt = @"Extract only the key search terms from the user's question. 
Remove conversational words like 'tell me about', 'what is', 'show me', 'my', 'the', etc.
Focus on: 
- Specific policy names (e.g., COSHH, GDPR, PPE)
- Technical terms and acronyms
- Important nouns and concepts
- Industry-specific terminology

IMPORTANT: Include common variations and alternative spellings to improve search coverage.
For compound words or hyphenated terms, include both versions:
- ""x-ray"" should also include ""xray"" and ""x ray""
- ""healthcare"" should also include ""health care""
- ""covid-19"" should also include ""covid19"" and ""covid""
- ""email"" should also include ""e-mail""

Return the search terms separated by spaces, including variations. Keep it concise but comprehensive.

Examples:
User: ""Tell me about my COSHH policies.""
Output: COSHH policies

User: ""What is the fire safety procedure?""
Output: fire safety procedure

User: ""Show me information about data protection and GDPR compliance.""
Output: data protection GDPR compliance

User: ""Can you explain our health and safety regulations?""
Output: health safety regulations

User: ""Tell me about x-ray safety""
Output: x-ray xray x ray safety

User: ""What are the COVID-19 protocols?""
Output: COVID-19 covid19 covid protocols";

            var messages = new List<ChatMessage>
            {
                new SystemChatMessage(extractionPrompt),
                new UserChatMessage($"User question: {userQuery}")
            };

            var chatOptions = new ChatCompletionOptions();
            var completion = await chatClient.CompleteChatAsync(messages, chatOptions);

            var extractedTerms = completion.Value.Content[0].Text.Trim();
            
            // Fallback to original query if extraction fails or returns empty
            if (string.IsNullOrWhiteSpace(extractedTerms) || extractedTerms.Length < 2)
            {
                _logger.LogWarning("Search term extraction returned empty or too short, using original query");
                return userQuery;
            }

            return extractedTerms;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error extracting search terms, using original query");
            return userQuery; // Fallback to original query if extraction fails
        }
    }

    /// <summary>
    /// Searches Azure Cognitive Search for relevant documents filtered by tenant.
    /// </summary>
    private async Task<List<ComplianceDocument>> SearchDocumentsAsync(string query, string tenantId)
    {
        try
        {
            var searchOptions = new SearchOptions
            {
                Filter = $"tenantId eq '{tenantId}'",
                Size = _searchConfig.TopResults,
                IncludeTotalCount = true,  // Enable total count for debugging
                Select = { "id", "content", "documentId", "documentName", "tenantId", "version", "page", "totalPages" }
            };

            _logger.LogInformation("Executing Azure Search query: '{Query}' with filter: '{Filter}', TopResults: {TopResults}", 
                query, searchOptions.Filter, _searchConfig.TopResults);

            var searchResponse = await _searchClient.SearchAsync<ComplianceDocument>(query, searchOptions);
            var results = new List<ComplianceDocument>();

            _logger.LogInformation("Azure Search returned total count: {TotalCount}", searchResponse.Value.TotalCount);

            await foreach (var result in searchResponse.Value.GetResultsAsync())
            {
                results.Add(result.Document);
                _logger.LogInformation("Search result #{Index}: documentId={DocumentId}, documentName={DocumentName}, score={Score}, tenantId={TenantId}", 
                    results.Count, result.Document.DocumentId, result.Document.DocumentName, result.Score, result.Document.TenantId);
            }

            _logger.LogInformation("Retrieved {Count} documents after enumeration", results.Count);

            return results;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error searching Azure Cognitive Search for tenant: {TenantId}", tenantId);
            throw;
        }
    }

    /// <summary>
    /// Generates AI response using Azure OpenAI with structured output format.
    /// </summary>
    private async Task<StructuredChatResponse> GenerateAIResponseAsync(string userMessage, List<ComplianceDocument> searchResults)
    {
        try
        {
            // Build context from search results
            var context = BuildContextFromSearchResults(searchResults);

            // Create system prompt with crystal clear citation rules
            var systemPrompt = $@"You are a UK dental compliance assistant.

CRITICAL RULE: Your citation numbers MUST match your source_document_ids list.
- If source_document_ids has 3 items, you can ONLY use [1], [2], [3]
- If source_document_ids has 2 items, you can ONLY use [1], [2]
- NEVER use [4] if you only have 3 documents. NEVER use [3] if you only have 2 documents.
- The number in brackets = the position in YOUR source_document_ids array.

WORKFLOW:
1. Read the documents below
2. Pick ONLY the relevant ones (ignore irrelevant documents completely)
3. Create source_document_ids array with ONLY the Document IDs you picked
4. Write your answer using ONLY those picked documents
5. Use [1] for first ID in your array, [2] for second, [3] for third, etc.
6. Generate 2-3 relevant follow-up questions the user might ask next
7. DOUBLE CHECK: highest citation number = length of source_document_ids array

RESPONSE FORMAT (JSON):
{{
  ""answer"": ""Your answer with [1] citations [2] only"",
  ""source_document_ids"": [""guid-of-first-doc"", ""guid-of-second-doc""],
  ""follow_up_questions"": [""What about X?"", ""How does Y apply?"", ""When should Z be done?""]
}}

EXAMPLE:
Documents given: DOC-A, DOC-B, DOC-C, DOC-D, DOC-E
You pick: DOC-B and DOC-D (the rest aren't relevant)
Your source_document_ids: [""guid-of-DOC-B"", ""guid-of-DOC-D""]
Your answer citations: ONLY use [1] and [2]. Never [3], [4], or [5].
Your follow_up_questions: [""What are the specific requirements for X?"", ""How often should Y be reviewed?""]

RULES:
- Answer ONLY from provided documents
- If info not in documents, say ""I cannot find information about [topic] in the provided documents""
- Cite after every fact
- Always generate 2-3 follow-up questions related to the topic
- Provided documents are organizational policies
- If the user is asking for actual support (tech support, help with issues, queries, etc.), respond with: ""For technical support and queries, please visit our support portal at [https://help.agiliosoftware.com/s/](https://help.agiliosoftware.com/s/)"" and do NOT generate any follow-up questions. Set follow_up_questions to an empty array.

AVAILABLE DOCUMENTS:
{context}";

            var userPrompt = $"Question: {userMessage}";

            _logger.LogDebug("Calling Azure OpenAI with {DocumentCount} documents in context", searchResults.Count);

            // Call Azure OpenAI
            ChatClient chatClient = _openAIClient.GetChatClient(_openAIConfig.DeploymentName);
            
            var chatMessages = new List<ChatMessage>
            {
                new SystemChatMessage(systemPrompt),
                new UserChatMessage(userPrompt)
            };

            var chatOptions = new ChatCompletionOptions
            {
                ResponseFormat = ChatResponseFormat.CreateJsonObjectFormat()
            };

            var completion = await chatClient.CompleteChatAsync(chatMessages, chatOptions);
            var responseContent = completion.Value.Content[0].Text;

            _logger.LogDebug("Received response from Azure OpenAI, length: {Length}", responseContent.Length);

            // Parse structured response
            var structuredResponse = JsonSerializer.Deserialize<StructuredChatResponse>(responseContent);

            if (structuredResponse == null)
            {
                throw new InvalidOperationException("Failed to parse Azure OpenAI response as StructuredChatResponse");
            }

            _logger.LogInformation("Parsed AI response - Answer length: {AnswerLength}, Source document IDs count: {SourceCount}, IDs: [{SourceIds}], Follow-up questions count: {FollowUpCount}", 
                structuredResponse.Answer?.Length ?? 0, 
                structuredResponse.SourceDocumentIds?.Count ?? 0,
                string.Join(", ", structuredResponse.SourceDocumentIds ?? new List<string>()),
                structuredResponse.FollowUpQuestions?.Count ?? 0);
            
            if (structuredResponse.FollowUpQuestions == null || !structuredResponse.FollowUpQuestions.Any())
            {
                _logger.LogWarning("AI response did not include any follow-up questions - this may indicate the LLM didn't follow the response format");
            }

            return structuredResponse;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error calling Azure OpenAI");
            throw;
        }
    }

    /// <summary>
    /// Builds context string from search results for the LLM.
    /// </summary>
    private string BuildContextFromSearchResults(List<ComplianceDocument> searchResults)
    {
        var contextParts = searchResults.Select((doc, index) => 
            $@"
[DOCUMENT {index + 1}]
Document ID: {doc.DocumentId}
Document Name: {doc.DocumentName}
Page: {doc.Page}/{doc.TotalPages}
Content:
{doc.Content}
---
");

        return string.Join("\n", contextParts);
    }

    /// <summary>
    /// Builds final ChatResponse from structured AI response and search results.
    /// </summary>
    private ChatResponse BuildChatResponse(StructuredChatResponse aiResponse, List<ComplianceDocument> searchResults)
    {
        _logger.LogInformation("Building footnotes from source document IDs: [{SourceIds}]", 
            string.Join(", ", aiResponse.SourceDocumentIds ?? new List<string>()));

        // Create a lookup dictionary for quick document retrieval by GUID
        var documentMap = searchResults
            .GroupBy(d => d.DocumentId)
            .ToDictionary(g => g.Key, g => g.First());

        // Build footnotes from source document IDs (GUIDs in the LLM's chosen order)
        var footnotes = new List<Footnote>();

        foreach (var docId in aiResponse.SourceDocumentIds)
        {
            _logger.LogDebug("Processing source document ID: {DocId}", docId);
            
            if (documentMap.TryGetValue(docId, out var doc))
            {
                _logger.LogInformation("Adding footnote for document: {DocId} - {DocName}", 
                    docId, doc.DocumentName);
                footnotes.Add(new Footnote
                {
                    DocumentName = doc.DocumentName,
                    DocumentId = Guid.TryParse(doc.DocumentId, out var guid) ? guid : Guid.NewGuid()
                });
            }
            else
            {
                _logger.LogWarning("Document ID {DocId} not found in search results", docId);
            }
        }

        // Log if no sources were cited
        if (!footnotes.Any())
        {
            _logger.LogWarning("AI response did not cite any specific sources - no footnotes will be displayed. Source IDs provided: [{SourceIds}]",
                string.Join(", ", aiResponse.SourceDocumentIds ?? new List<string>()));
        }
        else
        {
            _logger.LogInformation("Successfully built {Count} footnotes in LLM-specified order", footnotes.Count);
        }

        // Strip invalid citations from the response text
        var cleanedResponse = StripInvalidCitations(aiResponse.Answer, footnotes.Count);

        return new ChatResponse
        {
            Response = cleanedResponse,
            FollowUpQuestions = aiResponse.FollowUpQuestions?.Take(3).ToList() ?? new List<string>(),
            Footnotes = footnotes
        };
    }

    /// <summary>
    /// Removes citation numbers that exceed the actual number of footnotes.
    /// For example, if there are only 3 footnotes, removes [4], [5], etc.
    /// </summary>
    private string StripInvalidCitations(string response, int validCitationCount)
    {
        if (string.IsNullOrEmpty(response) || validCitationCount <= 0)
        {
            return response;
        }

        // Pattern matches [n] where n is a number
        var citationPattern = @"\[(\d+)\]";
        var invalidCitations = new List<string>();

        var matches = System.Text.RegularExpressions.Regex.Matches(response, citationPattern);
        foreach (System.Text.RegularExpressions.Match match in matches)
        {
            var citationNumber = int.Parse(match.Groups[1].Value);
            if (citationNumber > validCitationCount)
            {
                invalidCitations.Add(match.Value);
            }
        }

        if (invalidCitations.Any())
        {
            _logger.LogWarning("Stripping {Count} invalid citations from response: {Citations}. Valid citation count: {ValidCount}",
                invalidCitations.Count,
                string.Join(", ", invalidCitations.Distinct()),
                validCitationCount);

            foreach (var invalidCitation in invalidCitations.Distinct())
            {
                response = response.Replace(invalidCitation, "");
            }

            // Clean up any double spaces left behind
            response = System.Text.RegularExpressions.Regex.Replace(response, @"\s{2,}", " ");
        }

        return response;
    }

    /// <summary>
    /// Creates a response when no search results are found.
    /// </summary>
    private ChatResponse CreateNoResultsResponse()
    {
        return new ChatResponse
        {
            Response = "I couldn't find any relevant information in the available documents to answer your question. " +
                      "This might be because:\n\n" +
                      "- The information is not yet available in the document library\n" +
                      "- The question is outside the scope of the available compliance documents\n" +
                      "- The search terms need to be more specific\n\n" +
                      "Please try rephrasing your question or contact your compliance administrator for assistance.",
            FollowUpQuestions = new List<string>
            {
                "What types of compliance documents are available?",
                "How can I search for specific regulations?",
                "Who can I contact for compliance questions?"
            },
            Footnotes = new List<Footnote>()
        };
    }

    public ChatResponse GenerateResponse(string userMessage, string tenantId)
    {
        // Synchronous wrapper for compatibility with IResponseGenerator interface
        return GenerateResponseAsync(userMessage, tenantId).GetAwaiter().GetResult();
    }
}