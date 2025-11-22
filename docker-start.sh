#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}ChatBotClient Docker Compose Setup${NC}"
echo "===================================="
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo -e "${RED}Error: Docker is not running. Please start Docker and try again.${NC}"
    exit 1
fi

# Check if Docker Compose is available
if ! command -v docker-compose &> /dev/null; then
    echo -e "${RED}Error: docker-compose is not installed. Please install it and try again.${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Docker is running${NC}"
echo -e "${GREEN}✓ Docker Compose is available${NC}"
echo ""

# Stop any existing containers
echo "Stopping existing containers..."
docker-compose down > /dev/null 2>&1

# Build and start services
echo ""
echo "Building and starting services..."
docker-compose up -d --build

# Wait for services to be ready
echo ""
echo "Waiting for services to start..."
sleep 5

# Check if services are running
if docker-compose ps | grep -q "Up"; then
    echo ""
    echo -e "${GREEN}✓ Services are running!${NC}"
    echo ""
    echo "Access points:"
    echo -e "  ${BLUE}Widget CDN:${NC}  http://localhost:9080/chat-widget.umd.cjs"
    echo -e "  ${BLUE}Sample App:${NC}  http://localhost:3000"
    echo ""
    echo "Commands:"
    echo "  View logs:        docker-compose logs -f"
    echo "  Stop services:    docker-compose down"
    echo "  Restart services: docker-compose restart"
    echo ""
    echo -e "${GREEN}Setup complete! Open http://localhost:3000 in your browser.${NC}"
else
    echo ""
    echo -e "${RED}Error: Services failed to start. Check logs with: docker-compose logs${NC}"
    exit 1
fi
