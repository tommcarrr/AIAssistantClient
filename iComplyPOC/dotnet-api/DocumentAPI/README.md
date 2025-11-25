# Document API

A lightweight .NET API for retrieving documents from Azure Blob Storage with metadata.

## Features

- Retrieve documents by filename from Azure Blob Storage
- Returns file contents along with metadata:
  - document_id
  - document_name
  - tenant_id
  - version
  - adopted_from_id
  - folder
  - category
  - code
  - last_edited

## Configuration

Configure via environment variables or appsettings.json:

- `BlobStorage:ConnectionString` - Azure Storage connection string
- `BlobStorage:ContainerName` - Blob container name

## API Endpoints

### Get Document
```
GET /api/document/{filename}
```

Returns:
```json
{
  "content": "document content here...",
  "metadata": {
    "documentId": "guid",
    "documentName": "filename.pdf",
    "tenantId": "tenant-guid",
    "version": "1.0",
    "adoptedFromId": "source-guid",
    "folder": "policies",
    "category": "health-safety",
    "code": "HS001",
    "lastEdited": "2025-11-25T10:30:00Z"
  }
}
```

### Health Check
```
GET /health
```

## Docker

The service runs on port 8004 and is configured via docker-compose.
