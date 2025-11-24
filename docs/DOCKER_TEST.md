# Docker Compose Test Environment

## Overview

This Docker Compose setup provides a complete testing environment for the ChatBotClient project with:

- **Widget CDN**: NGINX server hosting the chat widget JavaScript bundle
- **Sample App**: React application demonstrating widget integration
- Both services running in isolated Docker containers with proper networking

## Quick Start

### Windows (PowerShell)

```powershell
.\docker-start.ps1
```

### Linux/Mac

```bash
chmod +x docker-start.sh
./docker-start.sh
```

### Manual Start

```bash
docker-compose up -d --build
```

## Services

| Service | Port | URL | Description |
|---------|------|-----|-------------|
| widget-cdn | 9080 | http://localhost:9080 | NGINX CDN serving widget files |
| sample-app | 3000 | http://localhost:3000 | React sample application |

## Testing

### 1. Verify Widget CDN

```bash
# Check widget file is accessible
curl http://localhost:9080/chat-widget.umd.js

# Check health endpoint
curl http://localhost:9080/health
```

### 2. Test Sample App

Open http://localhost:3000 in your browser. You should see:

- React application loaded
- Chat widget icon in bottom-right corner
- Control panel with all API buttons
- Event log displaying widget events
- Mock backend simulation controls

### 3. Test Widget Integration

1. Click "Expand" to open the widget
2. Type a message and press Enter
3. Check Event Log shows user message
4. Use Mock Backend to send bot responses
5. Verify responses appear in widget

### 4. Test Network Communication

```bash
# Verify containers can communicate
docker-compose exec sample-app ping widget-cdn
```

## Architecture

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

## Files Created

### Docker Configuration

- `docker-compose.yml` - Multi-service orchestration
- `widget/Dockerfile` - Widget CDN container (already existed)
- `sample-app/Dockerfile` - Sample app container
- `sample-app/nginx.conf` - NGINX configuration for sample app

### Documentation

- `DOCKER.md` - Comprehensive Docker documentation
- `docker-start.sh` - Quick start script (Linux/Mac)
- `docker-start.ps1` - Quick start script (Windows)

### Updated Files

- `sample-app/index.html` - Updated to load widget from http://localhost:9080
- `README.md` - Added Docker Compose section

## Common Commands

```bash
# Start services
docker-compose up -d

# Start with rebuild
docker-compose up -d --build

# View logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f widget-cdn
docker-compose logs -f sample-app

# Stop services
docker-compose down

# Stop and remove volumes
docker-compose down -v

# Restart services
docker-compose restart

# Check service status
docker-compose ps

# Execute command in container
docker-compose exec widget-cdn ls /usr/share/nginx/html
docker-compose exec sample-app ls /usr/share/nginx/html
```

## Troubleshooting

### Port Already in Use

If port 9080 or 3000 is already in use:

1. Edit `docker-compose.yml`
2. Change port mappings (e.g., `"9080:80"` → `"9081:80"`)
3. Update `sample-app/index.html` widget script URL
4. Restart services

### Widget Not Loading

1. Check widget-cdn is running: `docker-compose ps`
2. Verify widget file exists: `curl http://localhost:9080/chat-widget.umd.js`
3. Check browser console for errors
4. Verify CORS headers: `curl -I http://localhost:9080/chat-widget.umd.js`

### Sample App Shows Blank Page

1. Check sample-app logs: `docker-compose logs sample-app`
2. Verify NGINX is running: `docker-compose exec sample-app ps aux`
3. Check files exist: `docker-compose exec sample-app ls /usr/share/nginx/html`

### Services Won't Start

```bash
# View detailed logs
docker-compose up

# Rebuild without cache
docker-compose build --no-cache
docker-compose up -d

# Check for port conflicts
netstat -an | findstr "9080 3000"  # Windows
lsof -i :9080,3000                  # Linux/Mac
```

## Production Considerations

This Docker Compose setup is designed for **development and testing only**. For production:

1. **Use environment variables** for configuration
2. **Enable HTTPS** with proper SSL certificates
3. **Implement proper logging** and log rotation
4. **Add monitoring and health checks**
5. **Use container orchestration** (Kubernetes, ECS, etc.)
6. **Implement security best practices**
7. **Configure CDN caching** headers
8. **Add rate limiting** and DDoS protection

## Next Steps

1. ✅ Both services running successfully
2. ✅ Widget loads from CDN
3. ✅ Sample app integrates widget
4. ✅ Full lifecycle testing available

The system is ready for complete end-to-end testing of:
- Widget loading from CDN
- Widget initialization
- All widget API methods
- Event callbacks
- Message persistence
- Fullscreen mode
- Position changes
- Mock backend simulation

## Cleanup

Remove all containers, networks, and images:

```bash
# Stop and remove containers
docker-compose down

# Remove volumes
docker-compose down -v

# Remove images
docker-compose down --rmi all

# Complete cleanup
docker system prune -a
```
