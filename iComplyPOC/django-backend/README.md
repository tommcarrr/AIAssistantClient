# Django Backend - iComply POC

Django 5.1.5 backend middleware for the iComply dental compliance chatbot POC.

## Architecture

This Django backend serves as middleware between the React frontend and the .NET API:

- **Frontend (React 0.14.9)** → **Django Backend (Port 8001)** → **.NET API (Port 8003)**

The Django backend adds tenant identification to requests before forwarding them to the .NET API.

## Technology Stack

- **Django 5.1.5**
- **Django REST Framework 3.16.1**
- **django-cors-headers 4.9.0** - CORS support for React frontend
- **requests 2.32.5** - HTTP client for .NET API communication
- **gunicorn 23.0.0** - Production WSGI server

## Project Structure

```
django-backend/
├── icomply_backend/        # Django project configuration
│   ├── settings.py         # Application settings
│   ├── urls.py            # URL routing
│   └── wsgi.py            # WSGI configuration
├── chat/                   # Chat application
│   ├── views.py           # View functions
│   ├── urls.py            # App URL patterns
│   ├── serializers.py     # DRF serializers
│   └── services.py        # Business logic
├── manage.py              # Django management script
├── requirements.txt       # Python dependencies
└── README.md             # This file
```

## Setup

### 1. Create Virtual Environment

```powershell
python -m venv venv
```

### 2. Activate Virtual Environment

**Windows (PowerShell):**
```powershell
.\venv\Scripts\Activate.ps1
```

**Linux/Mac:**
```bash
source venv/bin/activate
```

### 3. Install Dependencies

```powershell
pip install -r requirements.txt
```

### 4. Run Migrations

```powershell
python manage.py migrate
```

### 5. Start Development Server

```powershell
python manage.py runserver 8001
```

The server will start on `http://localhost:8001`

## API Endpoints

### Health Check

**Endpoint:** `GET /api/health/`

**Response:**
```json
{
    "status": "healthy",
    "service": "iComply Django Backend",
    "timestamp": "2025-11-22T22:24:17.123456Z"
}
```

### Chat (Coming Soon)

**Endpoint:** `POST /api/chat/`

**Request:**
```json
{
    "message": "Tell me about CQC compliance"
}
```

**Response:**
```json
{
    "response": "# CQC Essential Standards...",
    "followUpQuestions": ["..."],
    "footnotes": [...]
}
```

## Configuration

### CORS Settings

The backend is configured to allow requests from the React frontend on port 8082:

```python
CORS_ALLOWED_ORIGINS = [
    "http://localhost:8082",
]
```

### Logging

Structured logging is configured with console output:

- **Root level:** INFO
- **Django:** INFO
- **Chat app:** DEBUG

### REST Framework

JSON-only renderer and parser for API responses.

## Development

### Create Admin User

```powershell
python manage.py createsuperuser
```

Access admin panel at: `http://localhost:8001/admin/`

### Run Tests

```powershell
python manage.py test
```

### Check Code Style

```powershell
# Install flake8
pip install flake8

# Run linter
flake8 chat/ icomply_backend/
```

## Environment Variables

- `DEBUG` - Set to `False` in production
- `SECRET_KEY` - Generate new secret key for production
- `ALLOWED_HOSTS` - Configure allowed hosts for production

## Docker Support (Coming Soon)

Multi-stage Dockerfile will be created for containerized deployment.

## Production Deployment

For production, use gunicorn:

```powershell
gunicorn icomply_backend.wsgi:application --bind 0.0.0.0:8001
```

## Next Steps

1. **DJANGO-2.2:** Configure CORS for React frontend
2. **DJANGO-2.3:** Create chat serializers
3. **DJANGO-2.4:** Implement API service for .NET communication
4. **DJANGO-2.5:** Create chat view endpoint
5. **DJANGO-2.6:** Add tenant ID middleware
6. **DJANGO-2.7:** Add URL routing for chat
7. **DJANGO-2.8:** Create Dockerfile
8. **DJANGO-2.9:** Configure logging
9. **DJANGO-2.10:** Add unit tests
