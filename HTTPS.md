# HTTPS Configuration for iComply Stack

This document describes the HTTPS setup for the iComply stack using Docker Compose.

## Overview

The HTTPS configuration uses:
- **NGINX reverse proxy** with SSL termination
- **Self-signed certificates** for local development
- **Automatic HTTP to HTTPS redirect**
- **Centralized routing** through single HTTPS endpoint

## Quick Start

### Generate Certificates and Start

**PowerShell:**
```powershell
.\docker-start-https.ps1
```

**Bash:**
```bash
./docker-start-https.sh
```

This will:
1. Generate self-signed SSL certificates (if not present)
2. Build and start all services
3. Configure NGINX reverse proxy with SSL

### Access Points

All services accessible through HTTPS:
- **iComply Demo**: https://localhost/
- **Widget CDN**: https://localhost/widget/
- **Sample App**: https://localhost/sample-app/
- **Frontend**: https://localhost/frontend/
- **Django API**: https://localhost/api/
- **.NET API**: https://localhost/dotnet-api/
- **Document API**: https://localhost/document-api/

## Architecture

```
Browser (HTTPS)
    ↓
NGINX Proxy (:443)
    ├─→ icomply-demo:80         (/)
    ├─→ widget-cdn:80           (/widget/)
    ├─→ sample-app:80           (/sample-app/)
    ├─→ icomply-frontend:8082   (/frontend/)
    ├─→ django-backend:8001     (/api/)
    ├─→ dotnet-api:8003         (/dotnet-api/)
    └─→ document-api:8004       (/document-api/)
```

## SSL Certificates

### Generation

**Manual generation (PowerShell):**
```powershell
.\generate-certs.ps1
```

**Manual generation (Bash):**
```bash
./generate-certs.sh
```

### Certificate Details

- **Location**: `nginx/certs/`
- **Files**:
  - `server.crt` - SSL certificate
  - `server.key` - Private key
- **Validity**: 365 days
- **Algorithm**: RSA 2048-bit
- **Subject Alternative Names**:
  - DNS: localhost
  - DNS: *.localhost
  - IP: 127.0.0.1

### Browser Trust

Since these are self-signed certificates, browsers will show a security warning. You need to:

1. Click "Advanced" or "Details"
2. Click "Proceed to localhost" or "Accept the Risk"
3. Certificate will be trusted for this session

**For persistent trust (optional):**
- **Windows**: Import `nginx/certs/server.crt` to "Trusted Root Certification Authorities"
- **macOS**: Import to Keychain and set to "Always Trust"
- **Linux**: Copy to `/usr/local/share/ca-certificates/` and run `sudo update-ca-certificates`

## Configuration Files

### docker-compose.https.yml

Main compose file for HTTPS stack:
- All services expose internal ports only (no public ports except NGINX)
- NGINX proxy listens on 443 (HTTPS) and 80 (HTTP redirect)
- Health checks configured for all services

### nginx/nginx-ssl.conf

NGINX configuration:
- SSL/TLS 1.2 and 1.3 support
- HTTP to HTTPS redirect
- Security headers (HSTS, X-Frame-Options, etc.)
- Proxy configuration for each service
- CORS headers for widget and API

## Docker Commands

### Start Services
```powershell
docker-compose -f docker-compose.https.yml up -d --build
```

### View Logs
```powershell
# All services
docker-compose -f docker-compose.https.yml logs -f

# Specific service
docker-compose -f docker-compose.https.yml logs -f nginx-proxy
docker-compose -f docker-compose.https.yml logs -f dotnet-api
```

### Stop Services
```powershell
docker-compose -f docker-compose.https.yml down
```

### Rebuild Single Service
```powershell
docker-compose -f docker-compose.https.yml up -d --build dotnet-api
```

## Troubleshooting

### Certificate Issues

**Problem**: "NET::ERR_CERT_AUTHORITY_INVALID"
- **Solution**: This is expected with self-signed certificates. Click "Advanced" → "Proceed to localhost"

**Problem**: Certificate not found
- **Solution**: Run `.\generate-certs.ps1` or `./generate-certs.sh`

**Problem**: OpenSSL not found (Windows)
- **Solution**: Install OpenSSL:
  - Download from: https://slproweb.com/products/Win32OpenSSL.html
  - Or install via Chocolatey: `choco install openssl`
  - Or use Git for Windows (includes OpenSSL)

### Connection Issues

**Problem**: "Connection refused" on https://localhost
- **Check**: Ensure NGINX proxy is running
  ```powershell
  docker ps | Select-String nginx-proxy
  ```
- **Check**: View NGINX logs
  ```powershell
  docker logs icomply-nginx-proxy
  ```

**Problem**: Service not accessible through proxy
- **Check**: Service is running
  ```powershell
  docker-compose -f docker-compose.https.yml ps
  ```
- **Check**: Service health
  ```powershell
  docker-compose -f docker-compose.https.yml ps
  ```

### Port Conflicts

**Problem**: Port 443 or 80 already in use
- **Check**: What's using the port
  ```powershell
  Get-NetTCPConnection -LocalPort 443
  netstat -ano | findstr :443
  ```
- **Solution**: Stop the conflicting service or change port in `docker-compose.https.yml`

## Security Notes

⚠️ **These certificates are for development only**

- Self-signed certificates should **never** be used in production
- For production, use certificates from a trusted CA (Let's Encrypt, DigiCert, etc.)
- Private key (`server.key`) should be kept secure and never committed to git

## Production Deployment

For production HTTPS:

1. **Obtain valid SSL certificate** from a Certificate Authority
2. **Update nginx-ssl.conf** to point to production certificates
3. **Configure DNS** to point to your server
4. **Update CORS origins** in Django settings
5. **Set strong SSL ciphers** and security headers
6. **Enable OCSP stapling** for certificate validation
7. **Configure certificate renewal** (e.g., certbot for Let's Encrypt)

## Switching Between HTTP and HTTPS

### Use HTTP (original)
```powershell
.\docker-start.ps1
# or
docker-compose up -d --build
```

### Use HTTPS
```powershell
.\docker-start-https.ps1
# or
docker-compose -f docker-compose.https.yml up -d --build
```

**Note**: Don't run both simultaneously - they conflict on ports.

## CORS Configuration

The HTTPS setup includes CORS headers for:
- **Widget CDN** (`/widget/`): Allows all origins for GET requests
- **Django API** (`/api/`): Allows all origins for GET/POST requests

Update Django `ALLOWED_ORIGINS` in `.env`:
```
ALLOWED_ORIGINS=https://localhost,https://localhost:443
```

## Performance

SSL/TLS adds minimal overhead:
- ~1-2ms latency for handshake (first request)
- Negligible overhead for subsequent requests (session reuse)
- HTTP/2 support (automatic with HTTPS)
