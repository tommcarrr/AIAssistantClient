# Quick Start: Azure Integration

## For Development (Mock Responses)

```bash
# No setup needed - just run
docker-compose up --build
```

The chatbot will use hardcoded UK dental compliance responses.

## For Production (Azure Services)

### 1. Create Azure Resources

```bash
# Login to Azure
az login

# Create resources (takes 5-10 minutes)
az group create --name icomply-rg --location uksouth

az search service create \
  --name YOUR-SEARCH-NAME \
  --resource-group icomply-rg \
  --sku standard \
  --location uksouth

az cognitiveservices account create \
  --name YOUR-OPENAI-NAME \
  --resource-group icomply-rg \
  --kind OpenAI \
  --sku S0 \
  --location uksouth

# Deploy GPT-4
az cognitiveservices account deployment create \
  --name YOUR-OPENAI-NAME \
  --resource-group icomply-rg \
  --deployment-name gpt-4 \
  --model-name gpt-4 \
  --model-version "0613" \
  --model-format OpenAI \
  --scale-settings-scale-type "Standard"
```

### 2. Get Credentials

```bash
# Search endpoint and key
az search service show \
  --name YOUR-SEARCH-NAME \
  --resource-group icomply-rg \
  --query "[name, primaryMasterKey]"

# OpenAI endpoint and key
az cognitiveservices account show \
  --name YOUR-OPENAI-NAME \
  --resource-group icomply-rg \
  --query "properties.endpoint"

az cognitiveservices account keys list \
  --name YOUR-OPENAI-NAME \
  --resource-group icomply-rg \
  --query "key1"
```

### 3. Configure Environment

```bash
# Copy template
cp .env.example .env

# Edit with your values
nano .env
```

Paste your values:
```bash
USE_AZURE_SERVICES=true

AZURE_SEARCH_ENDPOINT=https://YOUR-SEARCH-NAME.search.windows.net
AZURE_SEARCH_API_KEY=paste-your-search-key
AZURE_SEARCH_INDEX_NAME=icomply-documents
AZURE_SEARCH_TOP_RESULTS=5

AZURE_OPENAI_ENDPOINT=https://YOUR-OPENAI-NAME.openai.azure.com/
AZURE_OPENAI_API_KEY=paste-your-openai-key
AZURE_OPENAI_DEPLOYMENT_NAME=gpt-4
AZURE_OPENAI_MAX_TOKENS=2000
AZURE_OPENAI_TEMPERATURE=0.3
```

### 4. Create Search Index

Create index with this schema (save as `index.json`):

```json
{
  "name": "icomply-documents",
  "fields": [
    {"name": "id", "type": "Edm.String", "key": true},
    {"name": "content", "type": "Edm.String", "searchable": true},
    {"name": "contentVector", "type": "Collection(Edm.Single)", "dimensions": 1536, "vectorSearchConfiguration": "default"},
    {"name": "tenantId", "type": "Edm.String", "filterable": true},
    {"name": "documentId", "type": "Edm.String", "filterable": true},
    {"name": "documentName", "type": "Edm.String", "facetable": true},
    {"name": "version", "type": "Edm.Int32"},
    {"name": "page", "type": "Edm.Int32"},
    {"name": "totalPages", "type": "Edm.Int32"},
    {"name": "contentLength", "type": "Edm.Int32"},
    {"name": "exportedAt", "type": "Edm.DateTimeOffset"}
  ],
  "vectorSearch": {
    "algorithmConfigurations": [
      {
        "name": "default",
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

Create the index:
```bash
az search index create \
  --service-name YOUR-SEARCH-NAME \
  --name icomply-documents \
  --body @index.json
```

### 5. Upload Documents

```bash
# Upload your documents to the index
# Example using Azure Search REST API:
curl -X POST "https://YOUR-SEARCH-NAME.search.windows.net/indexes/icomply-documents/docs/index?api-version=2023-11-01" \
  -H "Content-Type: application/json" \
  -H "api-key: YOUR-SEARCH-KEY" \
  -d @documents.json
```

### 6. Start Application

```bash
docker-compose up --build
```

### 7. Test

```bash
curl -X POST http://localhost:8003/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "message": "What are our infection control policies?",
    "tenantId": "your-tenant-id"
  }'
```

## Verify It's Working

### Check Logs
```bash
docker logs icomply-dotnet-api
```

You should see:
```
[INFO] Using AzureResponseGenerator with real Azure services
[INFO] Starting response generation for tenant: your-tenant-id
[DEBUG] Executing Azure Search query: 'infection control'
[DEBUG] Search result: documentId=doc-123, score=0.89
[INFO] Successfully generated response, sources: 2
```

### Common Issues

**"Using mock ResponseGenerator"**
- Check: `USE_AZURE_SERVICES=true` in .env
- Run: `docker-compose config` to verify variables

**"No search results found"**
- Check: Documents uploaded to index
- Check: tenantId matches your documents
- Verify: Index name is "icomply-documents"

**"Azure Search connection failed"**
- Check: Endpoint format includes `https://`
- Check: API key is admin key, not query key
- Test: `curl https://YOUR-SEARCH-NAME.search.windows.net/`

**"OpenAI API error"**
- Check: Deployment name matches (usually "gpt-4")
- Check: API key is correct
- Verify: Model deployed successfully

## Next Steps

1. ✅ Basic setup working
2. ⏭️ Upload more documents
3. ⏭️ Test with different questions
4. ⏭️ Configure monitoring
5. ⏭️ Set up Key Vault for secrets
6. ⏭️ Enable Application Insights

## Need Help?

See detailed documentation:
- **AZURE_INTEGRATION.md** - Complete setup guide
- **IMPLEMENTATION_SUMMARY.md** - Technical details
- **.env.example** - Configuration reference
