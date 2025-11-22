# POC_OVERVIEW.md

## Project Purpose
Proof of Concept for dental compliance chat assistant demonstrating integration between React 0.14.9 frontend, Django 5.1.5 middleware, and .NET 8 API backend with the chat widget.

## Architecture

```
Browser (React 0.14.9 + Chat Widget)
  ↓
Django 5.1.5 Backend (adds TenantId)
  ↓
.NET 8 API (generates compliance responses)
  ↓
Returns through Django
  ↓
Widget displays response
```

## Components

### 1. Frontend (`iComplyPOC/frontend`)
- React 0.14.9 application
- Minimal UI - mostly blank page
- Chat widget loaded from CDN
- Widget initialization with event handlers
- Thinking indicator during API calls

### 2. Django Backend (`iComplyPOC/django-backend`)
- Django 5.1.5 with Django REST Framework
- Receives messages from frontend
- Adds hardcoded TenantId to requests
- Proxies requests to .NET API
- Returns responses to frontend

### 3. .NET 8 API (`iComplyPOC/dotnet-api`)
- ASP.NET Core 8 Web API
- Receives requests with TenantId
- Generates simulated dental compliance responses
- Responses include:
  - Random UK dental compliance content
  - Follow-up questions
  - Markdown formatting
  - Footnotes with document names and GUID IDs

## Future Integration
- TenantId will be extracted from auth tokens (not hardcoded)
- Azure Cognitive Search integration for document retrieval
- Azure OpenAI model for intelligent responses
- Real document citations with GUIDs

## Technology Stack
- **Frontend**: React 0.14.9, Webpack, TypeScript
- **Backend**: Django 5.1.5, Django REST Framework, Python 3.11+
- **API**: .NET 8, ASP.NET Core, C#
- **Widget**: Existing chat-widget from CDN
- **Deployment**: Docker Compose (all services)

## Development Requirements
- Node.js for frontend build
- Python 3.11+ for Django
- .NET 8 SDK for API
- Docker & Docker Compose for deployment
