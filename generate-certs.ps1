# Generate self-signed SSL certificates for local development
# This script creates certificates valid for 365 days

# Create certs directory if it doesn't exist
New-Item -ItemType Directory -Force -Path "nginx\certs" | Out-Null

Write-Host "Generating self-signed SSL certificate..." -ForegroundColor Green

# Check if OpenSSL is available
$opensslPath = Get-Command openssl -ErrorAction SilentlyContinue

if (-not $opensslPath) {
    Write-Host "ERROR: OpenSSL not found in PATH" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please install OpenSSL:" -ForegroundColor Yellow
    Write-Host "  - Download from: https://slproweb.com/products/Win32OpenSSL.html"
    Write-Host "  - Or install via Chocolatey: choco install openssl"
    Write-Host "  - Or install via Git for Windows (includes OpenSSL)"
    exit 1
}

# Generate private key and certificate with Subject Alternative Names
& openssl req -x509 -nodes -days 365 -newkey rsa:2048 `
    -keyout nginx\certs\server.key `
    -out nginx\certs\server.crt `
    -subj "/C=US/ST=State/L=City/O=Organization/CN=localhost" `
    -addext "subjectAltName=DNS:localhost,DNS:*.localhost,IP:127.0.0.1"

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✓ SSL certificates generated successfully!" -ForegroundColor Green
    Write-Host "  - Certificate: nginx\certs\server.crt" -ForegroundColor Cyan
    Write-Host "  - Private Key: nginx\certs\server.key" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Note: These are self-signed certificates for development only." -ForegroundColor Yellow
    Write-Host "Your browser will show a security warning that you'll need to accept." -ForegroundColor Yellow
} else {
    Write-Host ""
    Write-Host "ERROR: Failed to generate certificates" -ForegroundColor Red
    exit 1
}
