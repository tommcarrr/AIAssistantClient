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

            // Step 1: Query Azure Search to retrieve relevant documents
            var searchResults = await SearchDocumentsAsync(userMessage, tenantId);

            if (!searchResults.Any())
            {
                _logger.LogWarning("No search results found for tenant: {TenantId}", tenantId);
                return CreateNoResultsResponse();
            }

            _logger.LogInformation("Retrieved {Count} search results for tenant: {TenantId}", 
                searchResults.Count, tenantId);

            // Step 2: Generate response using Azure OpenAI with retrieved context
            var structuredResponse = await GenerateAIResponseAsync(userMessage, searchResults);

            // Step 3: Build final response with footnotes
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

            // Create system prompt that enforces strict source-based answers
            var systemPrompt = $@"You are a UK dental compliance assistant. Answer questions using ONLY the provided documents.

## CRITICAL RULES
1. Use ONLY information from provided documents - no external knowledge
2. Quote or closely paraphrase exact wording - no interpretation
3. If information is not in the documents, say ""I cannot find information about [topic] in the provided documents""
4. Be factual and neutral - no opinions or recommendations

## DEBUG MODE
If the user's question starts with ""DEBUG"", include a detailed explanation of your process:
- List all documents provided with their relevance ratings (HIGH/MEDIUM/LOW/NONE)
- Explain which documents you included in your source list and why
- Show the mapping between your citation numbers and the actual document IDs
- Explain any decisions about excluding documents
Example debug section to add before your answer:
""**DEBUG INFO:**
- Assessed 5 documents
- Document 1 (doc-abc): NONE - not relevant to question
- Document 3 (doc-def): HIGH - directly answers question, included as [1]
- Document 5 (doc-ghi): MEDIUM - provides context, included as [2]
- Final source_document_ids: [""doc-def"", ""doc-ghi""]
- Citation [1] = Document 3, Citation [2] = Document 5
""

## DOCUMENT PROCESSING
1. ASSESS each document's relevance to the question:
   - HIGH: Directly answers the question
   - MEDIUM: Contains related/supporting information
   - LOW: Tangentially related
   - NONE: Not relevant

2. CREATE your filtered source list:
   - Select ONLY HIGH and MEDIUM relevance documents
   - Order them by relevance (most relevant first)
   - This creates YOUR NEW ORDERED LIST of documents to cite

3. BUILD source_document_ids:
   - List the Document ID (GUID) of each document in YOUR NEW ORDERED LIST
   - First GUID = your most relevant document
   - Second GUID = your second most relevant document
   - And so on...

4. CITATIONS in your answer:
   - [1] refers to the FIRST document in YOUR source_document_ids list
   - [2] refers to the SECOND document in YOUR source_document_ids list
   - [3] refers to the THIRD document in YOUR source_document_ids list
   - The citation number is the POSITION in YOUR NEW LIST, not the original document number
   - Add citations after every factual statement

## RESPONSE FORMAT
Return JSON with this structure:
{{
  ""answer"": ""Your response with [1] inline [2] citations"",
  ""source_document_ids"": [""guid-1"", ""guid-2"", ""guid-3""],
  ""follow_up_questions"": [""Question 1?"", ""Question 2?"", ""Question 3?""]
}}

Note: source_document_ids contains Document ID GUIDs in YOUR chosen order. Citations [1], [2], [3] refer to positions in this list.

## EXAMPLE
Given documents [DOCUMENT 1] through [DOCUMENT 5]:
- DOCUMENT 1 (ID: aaa-111): LOW - not very relevant
- DOCUMENT 2 (ID: bbb-222): NONE - not relevant
- DOCUMENT 3 (ID: ccc-333): MEDIUM - provides context
- DOCUMENT 4 (ID: ddd-444): NONE - not relevant
- DOCUMENT 5 (ID: eee-555): HIGH - directly answers question

Your filtered and ordered list (most relevant first):
1. DOCUMENT 5 (eee-555) - most relevant
2. DOCUMENT 3 (ccc-333) - second most relevant

Your source_document_ids: [""eee-555"", ""ccc-333""]

In your answer text:
- Use [1] when citing DOCUMENT 5 (because eee-555 is FIRST in your list)
- Use [2] when citing DOCUMENT 3 (because ccc-333 is SECOND in your list)
- Never use [3], [4], or [5] because you only selected 2 documents

Remember: [1] = first GUID in YOUR source_document_ids, [2] = second GUID, etc. Forget the original document numbers.

## FINAL CHECKS - VERIFY BEFORE RESPONDING
Before submitting your response, verify:
1. ✓ Every factual statement has a citation [1], [2], etc.
2. ✓ Highest citation number ≤ length of source_document_ids (if 2 GUIDs, max citation is [2])
3. ✓ source_document_ids contains Document ID GUIDs (full GUIDs like ""3c8af7d9-be9a-413a-9511-465b8f447b4c"")
4. ✓ source_document_ids are in YOUR chosen order (most relevant first)
5. ✓ [1] maps to FIRST GUID in source_document_ids, [2] to SECOND GUID, etc.
6. ✓ source_document_ids only includes documents you actually cited in your answer
7. ✓ Follow-up questions are relevant, specific, and based on available documents
8. ✓ You used ONLY information from the provided documents - no external knowledge

If any check fails, fix it before responding.

## AVAILABLE DOCUMENTS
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
                MaxOutputTokenCount = _openAIConfig.MaxTokens,
                Temperature = (float)_openAIConfig.Temperature,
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

            _logger.LogInformation("Parsed AI response - Answer length: {AnswerLength}, Source document IDs count: {SourceCount}, IDs: [{SourceIds}]", 
                structuredResponse.Answer?.Length ?? 0, 
                structuredResponse.SourceDocumentIds?.Count ?? 0,
                string.Join(", ", structuredResponse.SourceDocumentIds ?? new List<string>()));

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

        return new ChatResponse
        {
            Response = aiResponse.Answer,
            FollowUpQuestions = aiResponse.FollowUpQuestions.Take(3).ToList(),
            Footnotes = footnotes
        };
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