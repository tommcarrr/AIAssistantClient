# Azure Integration Plan

## FUTURE-6.1: Azure Integration for iComply POC

### Document Purpose
This document provides a comprehensive plan for integrating Azure Cognitive Search and Azure OpenAI into the iComply POC to replace mock responses with real AI-powered compliance document search and response generation.

---

## Current Architecture (POC)

### Mock Response Flow
```
Browser → React Frontend (8082)
    ↓
Django Backend (8001)
    ↓
.NET ChatBotAPI (8003)
    ↓
MockResponseGenerator.cs (hardcoded responses)
    ↓
Returns: { response, followUpQuestions, footnotes }
```

### Current Limitations
- ✅ Hardcoded responses (5 dental compliance topics)
- ✅ No real document search
- ✅ No Azure OpenAI integration
- ✅ Tenant isolation designed but not enforced by data

---

## Target Architecture (Azure-Integrated)

### Azure Integration Flow
```
Browser → React Frontend (8082)
    ↓
Django Backend (8001)
    ↓
.NET ChatBotAPI (8003)
    ↓
┌─────────────────────────────────┐
│  AzureResponseGenerator.cs      │
│  (replaces MockResponseGenerator)│
└─────────────────────────────────┘
    ↓                      ↓
Azure Cognitive Search   Azure OpenAI
(Document retrieval)     (Response generation)
    ↓                      ↓
Returns: { response, followUpQuestions, footnotes }
```

### Components to Integrate
1. **Azure Cognitive Search** - Document retrieval with tenant filtering
2. **Azure OpenAI (GPT-4)** - Response generation with citations
3. **Azure Key Vault** - Secrets management (API keys, connection strings)
4. **Azure Application Insights** - Monitoring and logging (optional but recommended)

---

## Part 1: Azure Cognitive Search Integration

### Overview
Azure Cognitive Search will replace hardcoded document references with real document search and retrieval.

### 1.1 Azure Cognitive Search Setup

#### Create Search Service
```bash
# Azure CLI commands
az search service create \
  --name icomply-search \
  --resource-group icomply-rg \
  --sku standard \
  --location ukwest

# Get admin key
az search admin-key show \
  --service-name icomply-search \
  --resource-group icomply-rg
```

#### Create Search Index
**Index Name**: `compliance-documents`

**Index Schema** (JSON):
```json
{
  "name": "compliance-documents",
  "fields": [
    {
      "name": "documentId",
      "type": "Edm.String",
      "key": true,
      "searchable": false,
      "filterable": true,
      "sortable": false
    },
    {
      "name": "tenantId",
      "type": "Edm.String",
      "searchable": false,
      "filterable": true,
      "sortable": false,
      "facetable": true
    },
    {
      "name": "documentName",
      "type": "Edm.String",
      "searchable": true,
      "filterable": false,
      "sortable": true,
      "facetable": false
    },
    {
      "name": "content",
      "type": "Edm.String",
      "searchable": true,
      "filterable": false,
      "sortable": false,
      "analyzer": "en.microsoft"
    },
    {
      "name": "category",
      "type": "Edm.String",
      "searchable": true,
      "filterable": true,
      "sortable": false,
      "facetable": true
    },
    {
      "name": "tags",
      "type": "Collection(Edm.String)",
      "searchable": true,
      "filterable": true,
      "facetable": true
    },
    {
      "name": "lastModified",
      "type": "Edm.DateTimeOffset",
      "searchable": false,
      "filterable": true,
      "sortable": true
    },
    {
      "name": "contentVector",
      "type": "Collection(Edm.Single)",
      "searchable": true,
      "dimensions": 1536,
      "vectorSearchProfile": "vector-profile"
    }
  ],
  "vectorSearch": {
    "profiles": [
      {
        "name": "vector-profile",
        "algorithm": "hnsw"
      }
    ],
    "algorithms": [
      {
        "name": "hnsw",
        "kind": "hnsw",
        "hnswParameters": {
          "metric": "cosine",
          "m": 4,
          "efConstruction": 400,
          "efSearch": 500
        }
      }
    ]
  }
}
```

**Key Fields Explained**:
- `documentId`: Unique GUID for each document (primary key)
- `tenantId`: **CRITICAL** - Ensures tenant isolation (see section 1.2)
- `documentName`: Human-readable document name (e.g., "CQC Essential Standards")
- `content`: Full document text (searchable)
- `category`: Document category (e.g., "CQC", "GDPR", "Prescribing")
- `tags`: Keywords for filtering (e.g., ["dental", "compliance", "records"])
- `contentVector`: Embeddings for semantic search (1536 dimensions for text-embedding-ada-002)

### 1.2 Tenant Isolation with Azure Search

#### Why Tenant Filtering is Critical
- Each tenant (dental practice) should ONLY see their own documents
- Prevents data leakage between tenants
- Complies with GDPR and data protection requirements

#### How to Implement Tenant Filtering

**Option 1: Filter Parameter (Recommended)**
```csharp
// In AzureResponseGenerator.cs
var searchOptions = new SearchOptions
{
    Filter = $"tenantId eq '{tenantId}'",  // CRITICAL: Filter by tenant
    Size = 5,
    Select = { "documentId", "documentName", "content", "category" },
    IncludeTotalCount = true
};

var searchResults = await searchClient.SearchAsync<ComplianceDocument>(
    searchText: userQuery,
    searchOptions: searchOptions
);
```

**Option 2: Separate Indexes per Tenant (Alternative)**
- Create separate index for each tenant: `compliance-documents-{tenantId}`
- More complex to manage but provides stronger isolation
- Recommended only for very large tenants (>1M documents)

**Recommendation**: Use **Option 1** (filter parameter) for simplicity and cost-effectiveness.

#### Security Validation
```csharp
// Always validate tenant ID before searching
if (string.IsNullOrWhiteSpace(tenantId))
{
    throw new ArgumentException("Tenant ID is required", nameof(tenantId));
}

// Ensure tenant ID matches authenticated user's tenant
// (After authentication is implemented)
if (authenticatedUser.TenantId != tenantId)
{
    throw new UnauthorizedAccessException("User does not belong to specified tenant");
}
```

### 1.3 Search Query Structure

#### Basic Text Search
```csharp
public async Task<List<ComplianceDocument>> SearchDocumentsAsync(
    string query, 
    string tenantId, 
    int maxResults = 5)
{
    var searchOptions = new SearchOptions
    {
        Filter = $"tenantId eq '{tenantId}'",
        Size = maxResults,
        Select = { "documentId", "documentName", "content", "category" },
        HighlightFields = { "content" },  // Highlight matching text
        HighlightPreTag = "<mark>",
        HighlightPostTag = "</mark>"
    };

    var response = await searchClient.SearchAsync<ComplianceDocument>(
        searchText: query,
        searchOptions: searchOptions
    );

    var results = new List<ComplianceDocument>();
    await foreach (var result in response.Value.GetResultsAsync())
    {
        results.Add(result.Document);
    }

    return results;
}
```

#### Semantic Search (Recommended)
Uses Azure Cognitive Search's semantic ranking for better results:

```csharp
var searchOptions = new SearchOptions
{
    Filter = $"tenantId eq '{tenantId}'",
    Size = maxResults,
    QueryType = SearchQueryType.Semantic,
    SemanticSearchOptions = new SemanticSearchOptions
    {
        SemanticConfigurationName = "default",
        QueryCaption = new QueryCaption(QueryCaptionType.Extractive),
        QueryAnswer = new QueryAnswer(QueryAnswerType.Extractive)
    }
};
```

#### Hybrid Search (Best Results)
Combines keyword search + vector search + semantic ranking:

```csharp
// 1. Generate embedding for user query
var queryEmbedding = await openAIClient.GetEmbeddingsAsync(
    deploymentOrModelName: "text-embedding-ada-002",
    embeddingsOptions: new EmbeddingsOptions(query)
);

// 2. Perform hybrid search
var searchOptions = new SearchOptions
{
    Filter = $"tenantId eq '{tenantId}'",
    Size = maxResults,
    VectorSearch = new VectorSearchOptions
    {
        Queries = {
            new VectorizedQuery(queryEmbedding.Value.Data[0].Embedding.ToArray())
            {
                KNearestNeighborsCount = 10,
                Fields = { "contentVector" }
            }
        }
    },
    QueryType = SearchQueryType.Semantic,
    SemanticSearchOptions = new SemanticSearchOptions
    {
        SemanticConfigurationName = "default"
    }
};

var response = await searchClient.SearchAsync<ComplianceDocument>(
    searchText: query,
    searchOptions: searchOptions
);
```

**Recommendation**: Start with **semantic search**, upgrade to **hybrid search** for best results.

### 1.4 Extracting Document Citations

#### From Search Results to Footnotes
```csharp
public List<Footnote> ExtractFootnotes(SearchResults<ComplianceDocument> searchResults)
{
    var footnotes = new List<Footnote>();

    foreach (var result in searchResults.GetResults())
    {
        footnotes.Add(new Footnote
        {
            DocumentName = result.Document.DocumentName,
            DocumentId = result.Document.DocumentId,
            RelevanceScore = result.Score ?? 0.0,  // Optional: track relevance
            Excerpt = result.Highlights?["content"]?.FirstOrDefault()  // Highlighted snippet
        });
    }

    return footnotes;
}
```

#### Footnote Model (Update)
```csharp
public class Footnote
{
    public required string DocumentName { get; set; }
    public required string DocumentId { get; set; }
    
    // Optional enhancements
    public double RelevanceScore { get; set; }
    public string? Excerpt { get; set; }  // Highlighted text snippet
    public string? Url { get; set; }      // Link to full document (if available)
}
```

---

## Part 2: Azure OpenAI Integration

### Overview
Azure OpenAI will generate responses using search results as context, replacing hardcoded mock responses.

### 2.1 Azure OpenAI Setup

#### Create Azure OpenAI Resource
```bash
# Azure CLI commands
az cognitiveservices account create \
  --name icomply-openai \
  --resource-group icomply-rg \
  --kind OpenAI \
  --sku S0 \
  --location uksouth

# Get API key
az cognitiveservices account keys list \
  --name icomply-openai \
  --resource-group icomply-rg
```

#### Deploy GPT-4 Model
```bash
# Deploy GPT-4 (recommended for quality)
az cognitiveservices account deployment create \
  --name icomply-openai \
  --resource-group icomply-rg \
  --deployment-name gpt-4 \
  --model-name gpt-4 \
  --model-version "turbo-2024-04-09" \
  --model-format OpenAI \
  --sku-capacity 10 \
  --sku-name "Standard"

# Alternative: GPT-3.5-turbo (cheaper, faster)
az cognitiveservices account deployment create \
  --name icomply-openai \
  --resource-group icomply-rg \
  --deployment-name gpt-35-turbo \
  --model-name gpt-35-turbo \
  --model-version "0125" \
  --model-format OpenAI \
  --sku-capacity 50 \
  --sku-name "Standard"
```

**Recommendation**: Use **GPT-4** for production (better accuracy), **GPT-3.5-turbo** for development (cheaper).

### 2.2 Using Search Results as Context

#### Prompt Engineering Strategy
```csharp
public async Task<string> GenerateResponseWithContextAsync(
    string userQuery,
    List<ComplianceDocument> searchResults)
{
    // 1. Build context from search results
    var context = BuildContextFromDocuments(searchResults);

    // 2. Create system prompt
    var systemPrompt = @"
You are an AI assistant specialized in dental compliance in the UK.
You help dental practices understand and comply with regulations including CQC standards, GDPR, prescribing regulations, and record-keeping requirements.

Your responses should:
- Be accurate and cite specific regulations
- Use markdown formatting for clarity
- Be professional but accessible
- Include 2-3 relevant follow-up questions
- Reference the provided documents

Answer ONLY based on the information provided in the context below.
If you don't have enough information to answer, say so and suggest what information would be needed.
";

    // 3. Create user prompt with context
    var userPrompt = $@"
Context from compliance documents:
{context}

User question: {userQuery}

Please provide a comprehensive answer based on the context above.
Format your answer in markdown with headings, lists, and emphasis where appropriate.
";

    // 4. Call Azure OpenAI
    var chatCompletionsOptions = new ChatCompletionsOptions
    {
        DeploymentName = "gpt-4",  // or "gpt-35-turbo"
        Messages =
        {
            new ChatRequestSystemMessage(systemPrompt),
            new ChatRequestUserMessage(userPrompt)
        },
        Temperature = 0.3f,  // Low temperature for factual accuracy
        MaxTokens = 1000,
        FrequencyPenalty = 0.0f,
        PresencePenalty = 0.0f
    };

    var response = await openAIClient.GetChatCompletionsAsync(chatCompletionsOptions);

    return response.Value.Choices[0].Message.Content;
}

private string BuildContextFromDocuments(List<ComplianceDocument> documents)
{
    var contextBuilder = new StringBuilder();

    foreach (var doc in documents)
    {
        contextBuilder.AppendLine($"Document: {doc.DocumentName}");
        contextBuilder.AppendLine($"Content: {doc.Content}");
        contextBuilder.AppendLine("---");
    }

    return contextBuilder.ToString();
}
```

### 2.3 Generating Follow-Up Questions

#### Approach 1: Separate OpenAI Call (Recommended)
```csharp
public async Task<List<string>> GenerateFollowUpQuestionsAsync(
    string userQuery,
    string generatedResponse)
{
    var prompt = $@"
Based on this user question and answer about dental compliance, generate 3 relevant follow-up questions:

Original Question: {userQuery}

Answer: {generatedResponse}

Generate 3 specific, actionable follow-up questions that would help the user understand this topic better.
Return only the questions, one per line, without numbering.
";

    var chatCompletionsOptions = new ChatCompletionsOptions
    {
        DeploymentName = "gpt-4",
        Messages = { new ChatRequestUserMessage(prompt) },
        Temperature = 0.5f,  // Slightly higher for variety
        MaxTokens = 200
    };

    var response = await openAIClient.GetChatCompletionsAsync(chatCompletionsOptions);

    // Parse response into list of questions
    var questions = response.Value.Choices[0].Message.Content
        .Split('\n', StringSplitOptions.RemoveEmptyEntries)
        .Select(q => q.Trim())
        .Where(q => !string.IsNullOrEmpty(q))
        .Take(3)
        .ToList();

    return questions;
}
```

#### Approach 2: Single Call with Structured Output (More Efficient)
```csharp
// Use function calling to get structured output
var functionDefinition = new FunctionDefinition
{
    Name = "generate_compliance_response",
    Description = "Generate a compliance response with follow-up questions",
    Parameters = BinaryData.FromObjectAsJson(new
    {
        type = "object",
        properties = new
        {
            answer = new { type = "string", description = "The main answer in markdown format" },
            followUpQuestions = new
            {
                type = "array",
                items = new { type = "string" },
                description = "3 relevant follow-up questions"
            }
        },
        required = new[] { "answer", "followUpQuestions" }
    })
};

var chatCompletionsOptions = new ChatCompletionsOptions
{
    DeploymentName = "gpt-4",
    Messages = { /* system + user prompts */ },
    Functions = { functionDefinition },
    FunctionCall = FunctionCallPreference.Auto
};

var response = await openAIClient.GetChatCompletionsAsync(chatCompletionsOptions);

// Parse function call result
var functionCallResult = response.Value.Choices[0].Message.FunctionCall;
var result = JsonSerializer.Deserialize<ComplianceResponse>(functionCallResult.Arguments);
```

**Recommendation**: Start with **Approach 1** (simple), upgrade to **Approach 2** (efficient) after testing.

### 2.4 Response Generation with Citations

#### Ensuring Citations are Included
```csharp
public async Task<ChatResponse> GenerateFullResponseAsync(
    string userQuery,
    string tenantId)
{
    // 1. Search documents
    var searchResults = await SearchDocumentsAsync(userQuery, tenantId, maxResults: 5);

    if (!searchResults.Any())
    {
        return new ChatResponse
        {
            Response = "I don't have enough information to answer this question. Please ensure compliance documents are uploaded for your practice.",
            FollowUpQuestions = new List<string>
            {
                "What documents should be uploaded?",
                "How do I add compliance documents to the system?"
            },
            Footnotes = new List<Footnote>()
        };
    }

    // 2. Generate response with context
    var responseText = await GenerateResponseWithContextAsync(userQuery, searchResults);

    // 3. Generate follow-up questions
    var followUpQuestions = await GenerateFollowUpQuestionsAsync(userQuery, responseText);

    // 4. Extract footnotes from search results
    var footnotes = searchResults.Select(doc => new Footnote
    {
        DocumentName = doc.DocumentName,
        DocumentId = doc.DocumentId
    }).ToList();

    // 5. Return complete response
    return new ChatResponse
    {
        Response = responseText,
        FollowUpQuestions = followUpQuestions,
        Footnotes = footnotes
    };
}
```

---

## Part 3: Implementation Roadmap

### Phase 1: Azure Setup (1-2 days)
1. ✅ Create Azure resource group: `icomply-rg`
2. ✅ Create Azure Cognitive Search service
3. ✅ Create search index with tenant isolation
4. ✅ Create Azure OpenAI resource
5. ✅ Deploy GPT-4 model
6. ✅ Create Azure Key Vault for secrets

### Phase 2: .NET API Integration (3-5 days)
1. ✅ Create `AzureResponseGenerator.cs` implementing `IResponseGenerator`
2. ✅ Add Azure Search client configuration
3. ✅ Add Azure OpenAI client configuration
4. ✅ Implement tenant-filtered document search
5. ✅ Implement response generation with citations
6. ✅ Implement follow-up question generation
7. ✅ Add error handling and logging
8. ✅ Write unit tests

### Phase 3: Configuration & Secrets (1-2 days)
1. ✅ Move secrets to Azure Key Vault
2. ✅ Update `appsettings.json` with Azure config
3. ✅ Implement Key Vault secret retrieval
4. ✅ Configure managed identity for Key Vault access
5. ✅ Test secret rotation

### Phase 4: Document Ingestion (2-3 days)
1. ✅ Create document upload API endpoint
2. ✅ Implement document chunking (for large documents)
3. ✅ Generate embeddings for vector search
4. ✅ Index documents in Azure Search
5. ✅ Implement tenant isolation for uploads

### Phase 5: Testing & Optimization (2-3 days)
1. ✅ End-to-end testing with real documents
2. ✅ Performance testing (search + OpenAI latency)
3. ✅ Accuracy testing (validate responses against documents)
4. ✅ Cost optimization (token usage, search pricing)
5. ✅ Load testing (concurrent users)

### Phase 6: Production Deployment (1-2 days)
1. ✅ Deploy to Azure App Service / Container Apps
2. ✅ Configure monitoring (Application Insights)
3. ✅ Set up alerts (errors, high latency, high costs)
4. ✅ Final security review
5. ✅ Go-live checklist

**Total Estimated Time**: 10-17 days (2-3.5 weeks)

---

## Part 4: Code Changes Required

### 4.1 Update .NET API Configuration

#### appsettings.json
```json
{
  "AzureSearch": {
    "ServiceName": "icomply-search",
    "IndexName": "compliance-documents",
    "ApiKeySecretName": "azure-search-api-key"
  },
  "AzureOpenAI": {
    "Endpoint": "https://icomply-openai.openai.azure.com/",
    "DeploymentName": "gpt-4",
    "ApiKeySecretName": "azure-openai-api-key",
    "EmbeddingDeploymentName": "text-embedding-ada-002"
  },
  "AzureKeyVault": {
    "VaultUri": "https://icomply-keyvault.vault.azure.net/"
  },
  "ResponseGenerator": {
    "MaxSearchResults": 5,
    "MaxTokens": 1000,
    "Temperature": 0.3
  }
}
```

### 4.2 Implement IResponseGenerator

#### AzureResponseGenerator.cs (New File)
```csharp
using Azure;
using Azure.AI.OpenAI;
using Azure.Search.Documents;
using Azure.Search.Documents.Models;
using ChatBotAPI.Models;
using Microsoft.Extensions.Options;

namespace ChatBotAPI.Services;

public class AzureResponseGenerator : IResponseGenerator
{
    private readonly SearchClient _searchClient;
    private readonly OpenAIClient _openAIClient;
    private readonly ILogger<AzureResponseGenerator> _logger;
    private readonly AzureOpenAIConfig _openAIConfig;

    public AzureResponseGenerator(
        SearchClient searchClient,
        OpenAIClient openAIClient,
        IOptions<AzureOpenAIConfig> openAIConfig,
        ILogger<AzureResponseGenerator> logger)
    {
        _searchClient = searchClient;
        _openAIClient = openAIClient;
        _openAIConfig = openAIConfig.Value;
        _logger = logger;
    }

    public async Task<ChatResponse> GenerateResponseAsync(string message, string tenantId)
    {
        try
        {
            // 1. Search documents with tenant filtering
            var searchResults = await SearchDocumentsAsync(message, tenantId);

            if (!searchResults.Any())
            {
                return GenerateNoDocumentsResponse();
            }

            // 2. Generate response with Azure OpenAI
            var responseText = await GenerateResponseWithContextAsync(message, searchResults);

            // 3. Generate follow-up questions
            var followUpQuestions = await GenerateFollowUpQuestionsAsync(message, responseText);

            // 4. Extract footnotes
            var footnotes = ExtractFootnotes(searchResults);

            return new ChatResponse
            {
                Response = responseText,
                FollowUpQuestions = followUpQuestions,
                Footnotes = footnotes
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error generating response for tenant {TenantId}", tenantId);
            throw;
        }
    }

    // ... implement helper methods (see Part 2 for full code)
}
```

### 4.3 Update Dependency Injection

#### Program.cs
```csharp
// Add Azure Search
builder.Services.AddSingleton(sp =>
{
    var searchConfig = builder.Configuration.GetSection("AzureSearch").Get<AzureSearchConfig>();
    var keyVaultService = sp.GetRequiredService<IKeyVaultService>();
    var apiKey = keyVaultService.GetSecretAsync(searchConfig.ApiKeySecretName).GetAwaiter().GetResult();

    var endpoint = new Uri($"https://{searchConfig.ServiceName}.search.windows.net");
    var credential = new AzureKeyCredential(apiKey);

    return new SearchClient(endpoint, searchConfig.IndexName, credential);
});

// Add Azure OpenAI
builder.Services.AddSingleton(sp =>
{
    var openAIConfig = builder.Configuration.GetSection("AzureOpenAI").Get<AzureOpenAIConfig>();
    var keyVaultService = sp.GetRequiredService<IKeyVaultService>();
    var apiKey = keyVaultService.GetSecretAsync(openAIConfig.ApiKeySecretName).GetAwaiter().GetResult();

    var endpoint = new Uri(openAIConfig.Endpoint);
    var credential = new AzureKeyCredential(apiKey);

    return new OpenAIClient(endpoint, credential);
});

// Register AzureResponseGenerator instead of MockResponseGenerator
builder.Services.AddScoped<IResponseGenerator, AzureResponseGenerator>();

// Add Key Vault service
builder.Services.AddSingleton<IKeyVaultService, KeyVaultService>();
```

### 4.4 NuGet Packages Required

```xml
<!-- Add to ChatBotAPI.csproj -->
<ItemGroup>
  <PackageReference Include="Azure.Search.Documents" Version="11.6.0" />
  <PackageReference Include="Azure.AI.OpenAI" Version="1.0.0-beta.15" />
  <PackageReference Include="Azure.Identity" Version="1.12.0" />
  <PackageReference Include="Azure.Security.KeyVault.Secrets" Version="4.6.0" />
</ItemGroup>
```

---

## Part 5: Cost Estimation

### Azure Cognitive Search Pricing
**Standard Tier (S1)** - Recommended for production
- **Base cost**: ~£280/month (1 unit)
- **Storage**: 25 GB included
- **Additional storage**: ~£0.10/GB/month
- **Queries**: Unlimited

**Estimated Monthly Cost**: £280-350/month (depends on storage)

### Azure OpenAI Pricing
**GPT-4 Turbo**
- **Input tokens**: $0.01 per 1K tokens
- **Output tokens**: $0.03 per 1K tokens

**Example Usage**:
- 1,000 queries/day
- Avg 500 input tokens/query = 500K tokens/day
- Avg 300 output tokens/response = 300K tokens/day
- **Daily cost**: (500K × $0.01) + (300K × $0.03) = $5 + $9 = $14/day
- **Monthly cost**: $14 × 30 = **$420/month**

**Embeddings (text-embedding-ada-002)**
- **Cost**: $0.0001 per 1K tokens
- Minimal cost for document ingestion

### Total Estimated Monthly Cost
- **Azure Cognitive Search**: £280-350
- **Azure OpenAI**: £330 (~$420)
- **Azure Key Vault**: £4 (minimal)
- **Application Insights**: £20-50 (depends on volume)

**Total**: **£634-754/month** (~$800-950/month)

**Cost Optimization Tips**:
- Use GPT-3.5-turbo instead of GPT-4 (70% cheaper)
- Cache common responses
- Implement query deduplication
- Set token limits (max_tokens)

---

## Part 6: Testing Strategy

### Unit Tests
```csharp
[Fact]
public async Task GenerateResponse_WithValidQuery_ReturnsResponse()
{
    // Arrange
    var mockSearchClient = new Mock<SearchClient>();
    var mockOpenAIClient = new Mock<OpenAIClient>();
    var generator = new AzureResponseGenerator(mockSearchClient.Object, mockOpenAIClient.Object, ...);

    // Act
    var response = await generator.GenerateResponseAsync("What are CQC standards?", "tenant-001");

    // Assert
    Assert.NotNull(response.Response);
    Assert.NotEmpty(response.Footnotes);
    Assert.True(response.FollowUpQuestions.Count >= 2);
}

[Fact]
public async Task SearchDocuments_FiltersBy TenantId()
{
    // Arrange
    var mockSearchClient = new Mock<SearchClient>();
    mockSearchClient.Setup(x => x.SearchAsync<ComplianceDocument>(
        It.IsAny<string>(),
        It.Is<SearchOptions>(opts => opts.Filter.Contains("tenantId eq 'tenant-001'")),
        It.IsAny<CancellationToken>()
    )).ReturnsAsync(/* mock results */);

    // Act
    await generator.SearchDocumentsAsync("test", "tenant-001");

    // Assert
    mockSearchClient.Verify(x => x.SearchAsync<ComplianceDocument>(
        It.IsAny<string>(),
        It.Is<SearchOptions>(opts => opts.Filter.Contains("tenantId eq 'tenant-001'")),
        It.IsAny<CancellationToken>()
    ), Times.Once);
}
```

### Integration Tests
```csharp
[Fact]
public async Task EndToEnd_RealAzureServices_GeneratesValidResponse()
{
    // Arrange
    var searchClient = CreateRealSearchClient();
    var openAIClient = CreateRealOpenAIClient();
    var generator = new AzureResponseGenerator(searchClient, openAIClient, ...);

    // Act
    var response = await generator.GenerateResponseAsync("What are CQC standards?", "test-tenant");

    // Assert
    Assert.Contains("CQC", response.Response, StringComparison.OrdinalIgnoreCase);
    Assert.NotEmpty(response.Footnotes);
    Assert.All(response.Footnotes, fn => Assert.NotEmpty(fn.DocumentName));
}
```

### Performance Tests
```csharp
[Fact]
public async Task Performance_ResponseTime_UnderThreeSeconds()
{
    // Arrange
    var stopwatch = Stopwatch.StartNew();

    // Act
    var response = await generator.GenerateResponseAsync("test query", "tenant-001");

    // Assert
    stopwatch.Stop();
    Assert.True(stopwatch.ElapsedMilliseconds < 3000, 
        $"Response took {stopwatch.ElapsedMilliseconds}ms, expected < 3000ms");
}
```

---

## Part 7: Monitoring & Observability

### Application Insights Configuration
```csharp
builder.Services.AddApplicationInsightsTelemetry();

// Custom telemetry
public class TelemetryService
{
    private readonly TelemetryClient _telemetry;

    public void TrackSearchQuery(string query, string tenantId, int resultCount, long durationMs)
    {
        _telemetry.TrackEvent("SearchQuery", new Dictionary<string, string>
        {
            ["TenantId"] = tenantId,
            ["Query"] = query,
            ["ResultCount"] = resultCount.ToString(),
            ["DurationMs"] = durationMs.ToString()
        });
    }

    public void TrackOpenAIRequest(string model, int inputTokens, int outputTokens, double cost)
    {
        _telemetry.TrackMetric("OpenAI.InputTokens", inputTokens);
        _telemetry.TrackMetric("OpenAI.OutputTokens", outputTokens);
        _telemetry.TrackMetric("OpenAI.Cost", cost);
    }
}
```

### Key Metrics to Monitor
1. **Search Performance**
   - Avg search duration
   - Search result count distribution
   - Failed searches

2. **OpenAI Performance**
   - Avg token usage (input + output)
   - Daily token costs
   - Response generation duration

3. **System Health**
   - API latency (p50, p95, p99)
   - Error rates
   - Cache hit rates (if caching implemented)

4. **Business Metrics**
   - Queries per tenant
   - Most common questions
   - Follow-up question click rates

---

## Part 8: Migration Checklist

### Pre-Migration
- [ ] Azure resources created and configured
- [ ] Search index created with correct schema
- [ ] GPT-4 model deployed
- [ ] Key Vault configured with secrets
- [ ] Documents uploaded and indexed
- [ ] Unit tests written and passing
- [ ] Integration tests passing with real Azure services

### Migration Steps
1. [ ] Update `appsettings.json` with Azure configuration
2. [ ] Implement `AzureResponseGenerator.cs`
3. [ ] Implement `IKeyVaultService` for secret retrieval
4. [ ] Update `Program.cs` dependency injection
5. [ ] Add NuGet packages
6. [ ] Run all tests (unit + integration)
7. [ ] Deploy to staging environment
8. [ ] Smoke test in staging
9. [ ] Performance test in staging
10. [ ] Deploy to production
11. [ ] Monitor for 24 hours

### Post-Migration
- [ ] Verify all queries return valid responses
- [ ] Check Application Insights for errors
- [ ] Monitor costs (daily for first week)
- [ ] Collect user feedback
- [ ] Optimize based on real usage patterns

### Rollback Plan
If issues arise, immediately rollback to mock responses:

```csharp
// In Program.cs, change:
builder.Services.AddScoped<IResponseGenerator, MockResponseGenerator>();
// Instead of:
builder.Services.AddScoped<IResponseGenerator, AzureResponseGenerator>();
```

---

## Part 9: Security Considerations

### Secrets Management
- ✅ **Never commit API keys to git**
- ✅ Use Azure Key Vault for all secrets
- ✅ Use Managed Identity for Key Vault access (no passwords)
- ✅ Rotate keys regularly (quarterly minimum)

### Tenant Isolation
- ✅ Always filter searches by `tenantId`
- ✅ Validate tenant ID from authenticated user (after auth is implemented)
- ✅ Log all tenant-specific operations
- ✅ Regular audits of tenant data access

### Data Protection
- ✅ Encrypt data at rest (Azure Search default)
- ✅ Encrypt data in transit (HTTPS)
- ✅ Implement data retention policies
- ✅ GDPR compliance (right to erasure)

---

## Part 10: Future Enhancements

### Advanced Features
1. **Multi-language Support**
   - Add language detection
   - Use language-specific search analyzers
   - Support Welsh language (required for NHS Wales)

2. **Caching Layer**
   - Cache common queries (Redis/Azure Cache)
   - Reduce OpenAI costs by 50-70%
   - Implement cache invalidation strategy

3. **Feedback Loop**
   - Collect user feedback (thumbs up/down)
   - Use feedback to improve responses
   - Retrain/fine-tune models

4. **Document Upload UI**
   - Allow users to upload documents via UI
   - Automatic document processing pipeline
   - PDF text extraction
   - Document versioning

5. **Analytics Dashboard**
   - Most asked questions
   - Response quality metrics
   - Cost per query
   - User satisfaction scores

---

## Conclusion

This Azure Integration Plan provides a comprehensive roadmap for replacing mock responses with real Azure Cognitive Search and Azure OpenAI integration.

### Key Takeaways
1. ✅ **Tenant isolation is CRITICAL** - Always filter by tenantId
2. ✅ **Start simple** - Use semantic search before hybrid search
3. ✅ **Monitor costs** - OpenAI tokens can add up quickly
4. ✅ **Test thoroughly** - Integration tests with real Azure services
5. ✅ **Security first** - Use Key Vault, validate tenant access

### Estimated Timeline
- **Azure Setup**: 1-2 days
- **.NET Integration**: 3-5 days
- **Configuration**: 1-2 days
- **Document Ingestion**: 2-3 days
- **Testing**: 2-3 days
- **Deployment**: 1-2 days
- **Total**: **10-17 days (2-3.5 weeks)**

### Estimated Costs
- **Monthly**: £634-754 (~$800-950)
- **Optimization**: Can reduce by 50% with caching and GPT-3.5

### Next Steps
1. Review this plan with stakeholders
2. Get Azure subscription approval
3. Set up Azure resources
4. Begin Phase 1 (Azure Setup)

---

**Document Version**: 1.0  
**Last Updated**: 2025-11-24  
**Next Review**: After Azure setup completion
