# Docker Compose Setup

This directory contains a Docker Compose configuration for running the complete chat widget system including:
- Widget CDN and sample application
- iComply POC: Full-stack demonstration with .NET 8, Django 5.1.5, and React 0.14.9

## Services

### Widget & Sample App

#### widget-cdn (Port 9080)
- **Purpose:** NGINX CDN server hosting the built widget files
- **Image:** Built from `widget/Dockerfile`
- **Access:** <http://localhost:9080/chat-widget.umd.js>
- **Health Check:** Monitors `/health` endpoint

#### sample-app (Port 3000)
- **Purpose:** React sample application demonstrating widget integration
- **Image:** Built from `sample-app/Dockerfile`
- **Access:** http://localhost:3000
- **Dependencies:** Waits for widget-cdn to be healthy

### iComply POC Services

#### dotnet-api (Port 8003)
- **Purpose:** .NET 8 ChatBotAPI - Core response generation service
- **Image:** Built from `iComplyPOC/dotnet-api/Dockerfile`
- **Access:** http://localhost:8003
- **Health Check:** `GET /health`
- **Environment Variables:**
  - `ASPNETCORE_URLS=http://+:8003`
  - `ASPNETCORE_ENVIRONMENT=Development`

#### django-backend (Port 8001)
- **Purpose:** Django 5.1.5 middleware - Proxies requests to .NET API
- **Image:** Built from `iComplyPOC/django-backend/Dockerfile`
- **Access:** http://localhost:8001
- **Health Check:** `GET /api/health/`
- **Environment Variables:**
  - `DOTNET_API_URL=http://dotnet-api:8003` (Docker service name)
  - `ALLOWED_ORIGINS=http://localhost:8082,http://icomply-frontend:8082`
- **Dependencies:** Waits for dotnet-api to be healthy

#### icomply-frontend (Port 8082)
- **Purpose:** React 0.14.9 frontend - User interface for POC
- **Image:** Built from `iComplyPOC/frontend/Dockerfile`
- **Access:** http://localhost:8082
- **Health Check:** `wget /health`
- **Environment Variables:**
  - `DJANGO_API_URL=http://django-backend:8001` (for reference only)
- **Dependencies:** Waits for django-backend to be healthy
- **Note:** Browser makes requests to http://localhost:8001 from host machine

## Usage

### Start All Services

```bash
docker-compose up --build
```

This will:
1. Build the widget and create a CDN container
2. Build the sample app container
3. Start both services with proper networking
4. Widget CDN available at http://localhost:9080
5. Sample app available at http://localhost:3000

### Start in Background

```bash
docker-compose up -d --build
```

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f widget-cdn
docker-compose logs -f sample-app
```

### Stop Services

```bash
docker-compose down
```

### Rebuild Services

```bash
# Rebuild and restart all
docker-compose up --build --force-recreate

# Rebuild specific service
docker-compose up --build widget-cdn
```

## Architecture

### Widget & Sample App Architecture

```
┌─────────────────┐
│   Browser       │
│  localhost:3000 │
└────────┬────────┘
         │
         │ HTTP Request
         ▼
┌─────────────────────┐
│   sample-app        │
│   NGINX + React     │
│   Port 3000         │
└─────────┬───────────┘
          │
          │ Load widget script
          │ http://localhost:9080/chat-widget.umd.js
          ▼
┌─────────────────────┐
│   widget-cdn        │
│   NGINX CDN         │
│   Port 9080         │
└─────────────────────┘
```

### iComply POC Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                         Host Machine / Browser               │
│                                                              │
│  User opens http://localhost:8082 (icomply-frontend)        │
│  Browser loads React app                                     │
│  Browser makes API calls to http://localhost:8001            │
└────────────────────────┬─────────────────────────────────────┘
                         │
                         │ HTTP (port 8082)
                         ▼
         ┌───────────────────────────────┐
         │     icomply-frontend          │
         │     NGINX + React 0.14.9      │
         │     Port: 8082                │
         └───────────────────────────────┘
                         │
                         │ Browser → Django
                         │ HTTP (localhost:8001 from host)
                         ▼
         ┌───────────────────────────────┐
         │     django-backend            │
         │     Django 5.1.5 + Gunicorn   │
         │     Port: 8001                │
         │     Env: DOTNET_API_URL       │
         └──────────┬────────────────────┘
                    │
                    │ Container → Container
                    │ HTTP (http://dotnet-api:8003)
                    │ Uses Docker service name
                    ▼
         ┌───────────────────────────────┐
         │     dotnet-api                │
         │     .NET 8 ChatBotAPI         │
         │     Port: 8003                │
         └───────────────────────────────┘
```

### Networking Model

**Key Points:**
1. **Browser to Frontend**: Browser accesses React app via `http://localhost:8082` (mapped from host)
2. **Browser to Django**: Browser makes API calls to `http://localhost:8001` (mapped from host)
3. **Django to .NET**: Container-to-container communication via Docker service name `http://dotnet-api:8003`
4. **Service Discovery**: Docker's internal DNS resolves service names (e.g., `dotnet-api`, `django-backend`)
5. **Port Mapping**: All services expose ports to host for direct access and debugging

**Why this design:**
- Frontend is static files served by NGINX, runs in browser (not server-side)
- Browser cannot use Docker service names, must use localhost
- Server-to-server communication (Django → .NET) uses internal Docker network
- Allows local development AND Docker deployment with same codebase

## Network

Both services run on a shared Docker network (`chatbot-network`) which allows:
- Inter-service communication
- Service discovery by name
- Isolated networking from host

## Health Checks

The widget-cdn service includes a health check that:
- Pings the `/health` endpoint every 10 seconds
- Waits 5 seconds for response
- Retries 3 times before marking unhealthy
- Has a 5 second startup grace period

The sample-app service depends on the widget-cdn being healthy before starting.

## Testing

Once running, test the complete system:

1. **Widget CDN Test:**
   ```bash
   curl http://localhost:9080/chat-widget.umd.js
   curl http://localhost:9080/health
   ```

2. **Sample App Test:**
   - Open http://localhost:3000 in browser
   - Widget should load from CDN
   - All controls should work
   - Check browser console for errors

3. **Network Test:**
   ```bash
   docker-compose exec sample-app ping widget-cdn
   ```

## Troubleshooting

### Widget not loading
- Check widget-cdn is healthy: `docker-compose ps`
- Check CDN logs: `docker-compose logs widget-cdn`
- Verify widget file exists: `docker-compose exec widget-cdn ls -la /usr/share/nginx/html/`

### Sample app not accessible
- Check sample-app logs: `docker-compose logs sample-app`
- Verify port 3000 is not in use: `netstat -an | findstr 3000` (Windows)
- Check if service is running: `docker-compose ps`

### Build failures
- Clear Docker cache: `docker-compose build --no-cache`
- Check Node.js version in Dockerfile
- Verify npm dependencies are installed

### CORS issues
- NGINX configs include proper CORS headers
- Check browser console for CORS errors
- Verify widget-cdn nginx.conf has CORS headers

## Production Considerations

For production deployment:

1. **Use environment variables** for CDN URL instead of hardcoding
2. **Enable HTTPS** with proper certificates
3. **Add rate limiting** in NGINX configurations
4. **Configure proper logging** with log rotation
5. **Use container orchestration** (Kubernetes, ECS, etc.)
6. **Implement monitoring** and alerting
7. **Add CDN caching** headers for better performance
8. **Use multi-stage builds** for smaller images (already implemented)

## Cleanup

Remove all containers, networks, and volumes:

```bash
docker-compose down -v
```

Remove images:

```bash
docker-compose down --rmi all
```
