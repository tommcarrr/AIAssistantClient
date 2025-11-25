# Start the HTTPS Docker Compose stack
# This script generates SSL certificates if needed and starts all services

Write-Host "Starting iComply Stack with HTTPS..." -ForegroundColor Green
Write-Host ""

# Check if certificates exist
if (-not (Test-Path "nginx\certs\server.crt") -or -not (Test-Path "nginx\certs\server.key")) {
    Write-Host "SSL certificates not found. Generating..." -ForegroundColor Yellow
    & .\generate-certs.ps1
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Failed to generate certificates. Exiting." -ForegroundColor Red
        exit 1
    }
    Write-Host ""
}

# Start the stack
Write-Host "Starting Docker Compose services..." -ForegroundColor Cyan
docker-compose -f docker-compose.https.yml up -d --build

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✓ HTTPS stack started successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Available endpoints:" -ForegroundColor Yellow
    Write-Host "  - iComply Demo:      https://localhost/" -ForegroundColor Cyan
    Write-Host "  - Widget CDN:        https://localhost/widget/" -ForegroundColor Cyan
    Write-Host "  - Sample App:        https://localhost/sample-app/" -ForegroundColor Cyan
    Write-Host "  - Frontend:          https://localhost/frontend/" -ForegroundColor Cyan
    Write-Host "  - Django API:        https://localhost/api/" -ForegroundColor Cyan
    Write-Host "  - .NET API:          https://localhost/dotnet-api/" -ForegroundColor Cyan
    Write-Host "  - Document API:      https://localhost/document-api/" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Note: You'll need to accept the self-signed certificate warning in your browser." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "To view logs: docker-compose -f docker-compose.https.yml logs -f" -ForegroundColor Gray
    Write-Host "To stop:      docker-compose -f docker-compose.https.yml down" -ForegroundColor Gray
} else {
    Write-Host ""
    Write-Host "ERROR: Failed to start Docker Compose services" -ForegroundColor Red
    exit 1
}
