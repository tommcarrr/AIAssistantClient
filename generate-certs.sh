#!/bin/bash

# Generate self-signed SSL certificates for local development
# This script creates certificates valid for 365 days

# Create certs directory if it doesn't exist
mkdir -p nginx/certs

echo "Generating self-signed SSL certificate..."

# Generate private key and certificate
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout nginx/certs/server.key \
  -out nginx/certs/server.crt \
  -subj "/C=US/ST=State/L=City/O=Organization/CN=localhost" \
  -addext "subjectAltName=DNS:localhost,DNS:*.localhost,IP:127.0.0.1"

# Set appropriate permissions
chmod 600 nginx/certs/server.key
chmod 644 nginx/certs/server.crt

echo "✓ SSL certificates generated successfully!"
echo "  - Certificate: nginx/certs/server.crt"
echo "  - Private Key: nginx/certs/server.key"
echo ""
echo "Note: These are self-signed certificates for development only."
echo "Your browser will show a security warning that you'll need to accept."
