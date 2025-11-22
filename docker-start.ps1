# ChatBotClient Docker Compose Setup
# PowerShell script for Windows

Write-Host "ChatBotClient Docker Compose Setup" -ForegroundColor Blue
Write-Host "====================================" -ForegroundColor Blue
Write-Host ""

# Check if Docker is running
try {
    docker info | Out-Null
    Write-Host "✓ Docker is running" -ForegroundColor Green
} catch {
    Write-Host "Error: Docker is not running. Please start Docker and try again." -ForegroundColor Red
    exit 1
}

# Check if Docker Compose is available
try {
    docker-compose version | Out-Null
    Write-Host "✓ Docker Compose is available" -ForegroundColor Green
} catch {
    Write-Host "Error: docker-compose is not installed. Please install it and try again." -ForegroundColor Red
    exit 1
}

Write-Host ""

# Stop any existing containers
Write-Host "Stopping existing containers..."
docker-compose down 2>&1 | Out-Null

# Build and start services
Write-Host ""
Write-Host "Building and starting services..."
docker-compose up -d --build

# Wait for services to be ready
Write-Host ""
Write-Host "Waiting for services to start..."
Start-Sleep -Seconds 5

# Check if services are running
$status = docker-compose ps --format json | ConvertFrom-Json
$running = $status | Where-Object { $_.State -eq "running" }

if ($running) {
    Write-Host ""
    Write-Host "✓ Services are running!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Access points:"
    Write-Host "  Widget CDN:  " -NoNewline
    Write-Host "http://localhost:9080/chat-widget.umd.cjs" -ForegroundColor Cyan
    Write-Host "  Sample App:  " -NoNewline
    Write-Host "http://localhost:3000" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Commands:"
    Write-Host "  View logs:        docker-compose logs -f"
    Write-Host "  Stop services:    docker-compose down"
    Write-Host "  Restart services: docker-compose restart"
    Write-Host ""
    Write-Host "Setup complete! Open http://localhost:3000 in your browser." -ForegroundColor Green
} else {
    Write-Host ""
    Write-Host "Error: Services failed to start. Check logs with: docker-compose logs" -ForegroundColor Red
    exit 1
}
