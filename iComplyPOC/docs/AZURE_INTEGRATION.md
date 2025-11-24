# Azure Integration for iComply Chat Bot

This document explains how to configure and use Azure Cognitive Search and Azure OpenAI for production-ready RAG (Retrieval Augmented Generation) responses.

## Overview

The chat bot can operate in two modes:

1. **Mock Mode** (Default): Uses hardcoded UK dental compliance responses for testing
2. **Azure Mode**: Uses Azure Cognitive Search + Azure OpenAI for real-time responses from your document library

## Architecture

```
User Question
     ↓
Azure Cognitive Search (Hybrid: Vector + Keyword Search)
     ↓
Top 5 Most Relevant Documents (filtered by tenantId)
     ↓
Azure OpenAI GPT-4 (with strict RAG prompt)
     ↓
Structured JSON Response
     ↓
Parse & Format with Document Citations
     ↓
Return to User with Footnotes
```

## Prerequisites

### Azure Resources Required

1. **Azure Cognitive Search**
   - Standard tier or higher recommended (for semantic search)
   - Index name: `icomply-documents`
   - Index schema must include:
     - `id` (string, key)
     - `content` (string, searchable)
     - `contentVector` (Collection(Edm.Single), vector search field, 1536 dimensions)
     - `tenantId` (string, filterable)
     - `documentId` (string, filterable)
     - `documentName` (string, facetable)
     - `version` (int)
     - `page` (int)
     - `totalPages` (int)
     - `contentLength` (int)
     - `exportedAt` (DateTimeOffset)

2. **Azure OpenAI**
   - GPT-4 or GPT-3.5-Turbo deployment
   - Recommended: GPT-4 for better accuracy in compliance domain
   - Model must support JSON response format

## Configuration

### Step 1: Create Azure Resources

```bash
# Create Resource Group
az group create --name icomply-rg --location uksouth

# Create Azure Cognitive Search
az search service create \
  --name icomply-search \
  --resource-group icomply-rg \
  --sku standard \
  --location uksouth

# Create Azure OpenAI
az cognitiveservices account create \
  --name icomply-openai \
  --resource-group icomply-rg \
  --kind OpenAI \
  --sku S0 \
  --location uksouth

# Deploy GPT-4 Model
az cognitiveservices account deployment create \
  --name icomply-openai \
  --resource-group icomply-rg \
  --deployment-name gpt-4 \
  --model-name gpt-4 \
  --model-version "0613" \
  --model-format OpenAI \
  --scale-settings-scale-type "Standard"
```

### Step 2: Get Connection Details

```bash
# Get Search Endpoint and Key
az search admin-key show \
  --resource-group icomply-rg \
  --service-name icomply-search

# Get OpenAI Endpoint and Key
az cognitiveservices account show \
  --name icomply-openai \
  --resource-group icomply-rg \
  --query properties.endpoint -o tsv

az cognitiveservices account keys list \
  --name icomply-openai \
  --resource-group icomply-rg
```

### Step 3: Configure Environment Variables

Copy `.env.example` to `.env` and fill in your values:

```bash
# Copy the example file
cp .env.example .env

# Edit with your values
nano .env
```

Example `.env` file:

```bash
USE_AZURE_SERVICES=true

AZURE_SEARCH_ENDPOINT=https://icomply-search.search.windows.net
AZURE_SEARCH_API_KEY=your-search-admin-key-here
AZURE_SEARCH_INDEX_NAME=icomply-documents
AZURE_SEARCH_TOP_RESULTS=5

AZURE_OPENAI_ENDPOINT=https://icomply-openai.openai.azure.com/
AZURE_OPENAI_API_KEY=your-openai-key-here
AZURE_OPENAI_DEPLOYMENT_NAME=gpt-4
AZURE_OPENAI_MAX_TOKENS=2000
AZURE_OPENAI_TEMPERATURE=0.3
```

### Step 4: Start the Application

```bash
docker-compose up --build
```

## Testing

### Verify Mock Mode

```bash
# Should use mock responses
curl -X POST http://localhost:8003/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "message": "What are the CQC essential standards?",
    "tenantId": "test-tenant"
  }'
```

### Verify Azure Mode

```bash
# Set environment variable
export USE_AZURE_SERVICES=true

# Rebuild and test
docker-compose up --build

# Test with your actual tenant data
curl -X POST http://localhost:8003/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "message": "What policies do we have for infection control?",
    "tenantId": "your-actual-tenant-id"
  }'
```

## Response Format

Azure mode returns responses in this structure:

```json
{
  "response": "According to the documents, your infection control policies include...",
  "followUpQuestions": [
    "What are the hand hygiene requirements?",
    "How often should equipment be cleaned?",
    "What PPE is required?"
  ],
  "footnotes": [
    {
      "documentId": "123e4567-e89b-12d3-a456-426614174000",
      "documentName": "Infection Control Policy v2.3"
    }
  ]
}
```

## How It Works

### Search Phase

1. Query is sent to Azure Cognitive Search with tenant filter
2. Hybrid search (vector + keyword) retrieves top N documents
3. Results are ranked by relevance score
4. Only documents matching the tenant are returned

### Generation Phase

1. Retrieved documents are formatted as context
2. System prompt enforces strict source-based answering
3. Azure OpenAI generates structured JSON response:
   - `answer`: Main response text
   - `source_document_ids`: List of documents used
   - `follow_up_questions`: 2-3 relevant questions
   - `confidence`: high/medium/low
4. Response is parsed and mapped to ChatResponse format
5. Document IDs are resolved to Footnote objects

### System Prompt

The following prompt ensures responses stay grounded in your documents:

```
You are an AI assistant that answers questions STRICTLY based on the provided source documents.

CRITICAL RULES:
1. ONLY use information from the provided documents below
2. DO NOT use any external knowledge or make assumptions
3. If the documents don't contain the answer, explicitly state that
4. Always cite which document IDs you used for each part of your answer
5. Provide 2-3 relevant follow-up questions based ONLY on the document content
```

## Configuration Options

### Search Parameters

- **TopResults** (default: 5): Number of documents to retrieve
  - Lower values = faster, less context
  - Higher values = more thorough, slower, more expensive

### OpenAI Parameters

- **MaxTokens** (default: 2000): Maximum response length
  - 500-1000: Concise answers
  - 2000-4000: Detailed explanations
  
- **Temperature** (default: 0.3): Response creativity
  - 0.0-0.3: Factual, deterministic (recommended for compliance)
  - 0.4-0.7: Balanced
  - 0.8-1.0: Creative (not recommended)

## Monitoring & Logging

All Azure API calls are logged with Serilog:

```
[2025-01-08 10:23:45.123 +00:00] [INF] Starting response generation for tenant: tenant-123, message length: 45
[2025-01-08 10:23:45.345 +00:00] [DBG] Executing Azure Search query: 'infection control' with filter: 'tenantId eq 'tenant-123''
[2025-01-08 10:23:45.567 +00:00] [DBG] Search result: documentId=doc-456, documentName=Infection Control Policy.pdf, score=0.89
[2025-01-08 10:23:46.123 +00:00] [DBG] Calling Azure OpenAI with 5 documents in context
[2025-01-08 10:23:48.456 +00:00] [INF] Successfully generated response for tenant: tenant-123, sources: 2
```

## Cost Estimation

### Azure Cognitive Search
- Standard tier: ~£200/month base
- Search queries: ~£0.10 per 1000 queries

### Azure OpenAI (GPT-4)
- Input tokens: ~£0.03 per 1K tokens
- Output tokens: ~£0.06 per 1K tokens
- Average query: ~3000 input + 500 output = ~£0.12 per query

**Example**: 10,000 queries/month = ~£1,200/month

## Troubleshooting

### Error: "No search results found"

- Check tenant ID exists in your index
- Verify documents have been indexed
- Check Azure Search connection and API key

### Error: "Azure Search connection failed"

- Verify endpoint URL format: `https://<service>.search.windows.net`
- Check API key is admin key, not query key
- Ensure network connectivity to Azure

### Error: "OpenAI API error"

- Verify deployment name matches your Azure OpenAI deployment
- Check API key is valid
- Ensure model supports JSON response format

### Poor Response Quality

- Increase `TopResults` to provide more context
- Check document content quality in search index
- Verify documents are properly chunked and indexed
- Review system prompt for clarity

## Security Best Practices

1. **Never commit .env file** to version control
2. **Use Azure Key Vault** in production for secrets
3. **Enable Managed Identity** when running on Azure
4. **Rotate API keys** regularly
5. **Use HTTPS** for all API endpoints
6. **Implement rate limiting** on chat endpoint
7. **Filter by tenantId** on every search query

## Next Steps

1. ✅ Configure Azure resources
2. ✅ Update .env file
3. ✅ Test with sample queries
4. ⏭️ Upload documents to Azure Search index
5. ⏭️ Configure document processing pipeline
6. ⏭️ Set up monitoring and alerts
7. ⏭️ Implement caching for cost optimization

## Support

For issues or questions:
- Check Azure Portal for service health
- Review application logs in Docker
- Verify environment variables are loaded correctly
- Test Azure connections independently

## References

- [Azure Cognitive Search Documentation](https://learn.microsoft.com/en-us/azure/search/)
- [Azure OpenAI Documentation](https://learn.microsoft.com/en-us/azure/ai-services/openai/)
- [RAG Pattern Best Practices](https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/rag/)
