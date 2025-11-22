# DOTNET_REQUIREMENTS.md

.NET 8 API backend for iComply POC.

## Purpose
API service that generates simulated dental compliance chatbot responses with UK-specific content.

## Requirements

### Technology
- .NET 8 SDK
- ASP.NET Core 8 Web API
- C# 12
- Swagger/OpenAPI for documentation

### API Endpoints

#### POST `/api/chat`
**Request:**
```json
{
  "message": "string",
  "tenantId": "string"
}
```

**Response:**
```json
{
  "response": "string",
  "followUpQuestions": ["string"],
  "footnotes": [
    {
      "documentName": "string",
      "documentId": "guid"
    }
  ]
}
```

**Validation:**
- Message: Required, max 2000 characters
- TenantId: Required, validated format
- Return 400 for invalid requests

#### GET `/health`
**Response:**
```json
{
  "status": "healthy",
  "timestamp": "ISO8601 datetime"
}
```

### Response Generation

#### Content Topics (UK Dental Compliance)
- CQC (Care Quality Commission) regulations
- NHS dental contract requirements
- HTM 01-05 (decontamination standards)
- GDPR and patient data handling
- Clinical governance requirements
- Prescription writing regulations
- Medical devices regulations
- Staff training and CPD requirements
- Infection prevention and control
- Record keeping standards

#### Response Formatting
- **Markdown** with headers, lists, bold, italics
- **Paragraphs** with proper line breaks
- **Bullet points** for lists
- **Numbered lists** for steps

#### Follow-up Questions
- Generate 2-4 relevant follow-up questions per response
- Questions should be context-aware
- Examples:
  - "Would you like to know more about CQC inspection criteria?"
  - "Do you need guidance on HTM 01-05 implementation?"
  - "Should I explain the record retention requirements?"

#### Footnotes
- Include 1-5 footnote references per response
- Format:
  ```json
  {
    "documentName": "CQC Essential Standards Guide 2024",
    "documentId": "550e8400-e29b-41d4-a716-446655440000"
  }
  ```
- Document name should reference realistic UK dental compliance documents
- DocumentId: Valid GUID (Guid.NewGuid())
- Examples of document names:
  - "HTM 01-05 Decontamination Guidelines"
  - "NHS England Dental Contract Reform 2024"
  - "CQC Inspection Framework for Dental Practices"
  - "GDPR Compliance for Dental Records"
  - "BDA Good Practice Guidelines"

### Response Service

#### ResponseGenerator Service
- Singleton service injected via DI
- Methods:
  - `GenerateResponse(message, tenantId)`: Returns ChatResponse
  - `GetRandomTopic()`: Selects random compliance topic
  - `GenerateFollowUpQuestions()`: Creates 2-4 questions
  - `GenerateFootnotes()`: Creates 1-5 footnotes
  - `FormatWithMarkdown()`: Adds markdown formatting

#### TenantId Handling
- Log TenantId for each request
- Validate format (future: lookup in database)
- Include in response metadata (for logging)
- Ignore for POC response generation (no tenant-specific logic yet)

### Configuration
- CORS: Allow requests from `http://localhost:8001` (Django)
- Port: 8003
- Swagger UI: `/swagger`
- Logging: Structured logging with Serilog

### Project Structure
```
iComplyPOC/dotnet-api/
├── iComplyAPI/
│   ├── Controllers/
│   │   ├── ChatController.cs
│   │   └── HealthController.cs
│   ├── Models/
│   │   ├── ChatRequest.cs
│   │   ├── ChatResponse.cs
│   │   └── Footnote.cs
│   ├── Services/
│   │   ├── IResponseGenerator.cs
│   │   └── ResponseGenerator.cs
│   ├── Program.cs
│   └── appsettings.json
├── iComplyAPI.Tests/
│   └── ResponseGeneratorTests.cs
├── iComplyAPI.sln
├── Dockerfile
└── README.md
```

### Error Handling
- Global exception handling middleware
- Validation error responses (400)
- Internal server errors (500)
- Structured error responses with details

### Logging
- Request/response logging
- TenantId in log context
- Error logging with stack traces
- Performance metrics

### Deployment
- Docker multi-stage build
- Kestrel server
- Port: 8003
- Health checks

## Sample Responses

### Example 1: CQC Compliance
**User:** "What are the CQC essential standards?"

**Response:**
```
# CQC Essential Standards for Dental Practices

The Care Quality Commission (CQC) regulates dental practices in England under the **Health and Social Care Act 2008**. Here are the key standards:

## Five Key Questions

1. **Safe** - Are patients protected from harm?
2. **Effective** - Does care achieve good outcomes?
3. **Caring** - Are staff compassionate and respectful?
4. **Responsive** - Are services organised for patient needs?
5. **Well-led** - Is the practice well-managed?

### Key Requirements

- Maintain comprehensive clinical governance systems
- Ensure all staff receive appropriate training and supervision
- Follow HTM 01-05 decontamination protocols[1]
- Keep accurate patient records for minimum 10 years[2]
- Have appropriate insurance and indemnity cover

Regular CQC inspections assess compliance across all these domains.
```

**Follow-ups:**
- "Would you like to know more about CQC inspection preparation?"
- "Should I explain HTM 01-05 requirements in detail?"
- "Do you need guidance on clinical governance systems?"

**Footnotes:**
```json
[
  {
    "documentName": "HTM 01-05 Decontamination Guidelines 2013",
    "documentId": "f47ac10b-58cc-4372-a567-0e02b2c3d479"
  },
  {
    "documentName": "CQC Essential Standards of Quality and Safety",
    "documentId": "a3bb189e-8bf9-3888-9912-ace4e6543002"
  }
]
```

## Testing
- Unit tests for ResponseGenerator
- Controller integration tests
- Validation tests
- Markdown formatting tests
- FootnoteGeneration tests
