# DJANGO_REQUIREMENTS.md

Django 5.1.5 backend middleware for iComply POC.

## Purpose
Middleware layer that adds tenant context and proxies chat requests to .NET 8 API.

## Requirements

### Technology
- Django 5.1.5
- Django REST Framework 3.15+
- Python 3.11+
- requests library for HTTP client
- django-cors-headers for CORS

### API Endpoints

#### POST `/api/chat/message`
**Request:**
```json
{
  "message": "string"
}
```

**Processing:**
1. Receive message from frontend
2. Add hardcoded TenantId: `"tenant-demo-001"`
3. Forward to .NET API at `http://localhost:8003/api/chat`

**Proxy Request to .NET:**
```json
{
  "message": "string",
  "tenantId": "tenant-demo-001"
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

**Error Handling:**
- 400: Invalid request format
- 500: .NET API communication failure
- 504: .NET API timeout

### Configuration
- **CORS**: Allow requests from `http://localhost:8082` (frontend)
- **Allowed Hosts**: Configure for Docker networking
- **Debug**: False for production builds
- **Timeout**: 30 seconds for .NET API calls

### TenantId Management
- **Current**: Hardcoded as `"tenant-demo-001"`
- **Future**: Extract from JWT token in Authorization header
- **Location**: Middleware or service layer

### Middleware
- CORS headers
- Request logging
- Error handling middleware

### Project Structure
```
iComplyPOC/django-backend/
├── icomply_backend/
│   ├── settings.py
│   ├── urls.py
│   ├── wsgi.py
│   └── asgi.py
├── chat/
│   ├── views.py          # API views
│   ├── services.py       # .NET API client
│   ├── serializers.py    # Request/response serializers
│   └── urls.py           # Chat endpoints
├── requirements.txt
├── manage.py
├── Dockerfile
└── README.md
```

### Deployment
- Gunicorn WSGI server
- Port: 8001
- Docker container with multi-stage build
- Health check endpoint: `/health`

### Logging
- Request/response logging
- Error logging with stack traces
- TenantId logging for debugging

### Security Considerations
- Input validation
- SQL injection prevention (Django ORM)
- XSS prevention
- Rate limiting (future consideration)

## Testing
- Unit tests for serializers
- Integration tests for proxy logic
- Mock .NET API responses
- Error scenario testing
