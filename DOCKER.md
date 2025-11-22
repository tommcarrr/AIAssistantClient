# Docker Compose Setup

This directory contains a Docker Compose configuration for running the complete chat widget system with a CDN and sample application.

## Services

### widget-cdn (Port 8080)
- **Purpose:** NGINX CDN server hosting the built widget files
- **Image:** Built from `widget/Dockerfile`
- **Access:** <http://localhost:9080/chat-widget.umd.js>
- **Health Check:** Monitors `/health` endpoint

### sample-app (Port 3000)
- **Purpose:** React sample application demonstrating widget integration
- **Image:** Built from `sample-app/Dockerfile`
- **Access:** http://localhost:3000
- **Dependencies:** Waits for widget-cdn to be healthy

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
