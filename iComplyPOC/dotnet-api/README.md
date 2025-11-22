# iComply API

ASP.NET Core 8 Web API for generating simulated UK dental compliance chatbot responses.

## Overview

This API receives chat messages with tenant context and generates responses about UK dental compliance topics including CQC regulations, HTM 01-05 standards, NHS requirements, and GDPR compliance.

## Prerequisites

- .NET 8 SDK
- Visual Studio 2022 / VS Code / Rider (optional)

## Getting Started

### Build the project

```bash
dotnet build
```

### Run the API

```bash
dotnet run --project iComplyAPI/iComplyAPI.csproj
```

The API will start on `http://localhost:8003`

### Access Swagger UI

Open your browser to: `http://localhost:8003/swagger`

## Project Structure

```
iComplyAPI/
├── Controllers/       # API endpoints
├── Models/           # Request/response DTOs
├── Services/         # Business logic services
├── Program.cs        # Application entry point
└── appsettings.json  # Configuration
```

## API Endpoints

### POST /api/chat

Send a chat message and receive a dental compliance response.

**Request:**
```json
{
  "message": "What are the CQC standards?",
  "tenantId": "tenant-demo-001"
}
```

**Response:**
```json
{
  "response": "# CQC Essential Standards...",
  "followUpQuestions": [
    "Would you like to know more about CQC inspections?",
    "Should I explain HTM 01-05 requirements?"
  ],
  "footnotes": [
    {
      "documentName": "CQC Essential Standards Guide 2024",
      "documentId": "550e8400-e29b-41d4-a716-446655440000"
    }
  ]
}
```

### GET /health

Health check endpoint for monitoring.

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2024-11-22T21:19:00Z"
}
```

## Development

### Run tests

```bash
dotnet test
```

### Build for production

```bash
dotnet publish -c Release -o ./publish
```

## Docker

Build and run with Docker:

```bash
docker build -t icomply-api .
docker run -p 8003:8003 icomply-api
```

## Configuration

Configure the API via `appsettings.json` or environment variables:

- `ASPNETCORE_ENVIRONMENT`: Development/Production
- Logging levels
- CORS origins

## Future Integration

This POC uses mock responses. Future versions will integrate:
- Azure Cognitive Search for document retrieval
- Azure OpenAI for intelligent response generation
- Authentication/authorization with JWT tokens
- Real tenant-specific content filtering
