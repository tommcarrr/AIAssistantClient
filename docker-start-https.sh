#!/bin/bash

# Start the HTTPS Docker Compose stack
# This script generates SSL certificates if needed and starts all services

set -e

echo "Starting iComply Stack with HTTPS..."
echo ""

# Check if certificates exist
if [ ! -f "nginx/certs/server.crt" ] || [ ! -f "nginx/certs/server.key" ]; then
    echo "SSL certificates not found. Generating..."
    ./generate-certs.sh
    echo ""
fi

# Start the stack
echo "Starting Docker Compose services..."
docker-compose -f docker-compose.https.yml up -d --build

echo ""
echo "✓ HTTPS stack started successfully!"
echo ""
echo "Available endpoints:"
echo "  - iComply Demo:      https://localhost/"
echo "  - Widget CDN:        https://localhost/widget/"
echo "  - Sample App:        https://localhost/sample-app/"
echo "  - Frontend:          https://localhost/frontend/"
echo "  - Django API:        https://localhost/api/"
echo "  - .NET API:          https://localhost/dotnet-api/"
echo "  - Document API:      https://localhost/document-api/"
echo ""
echo "Note: You'll need to accept the self-signed certificate warning in your browser."
echo ""
echo "To view logs: docker-compose -f docker-compose.https.yml logs -f"
echo "To stop:      docker-compose -f docker-compose.https.yml down"
