#!/bin/bash

# Image Processing Test Script
echo "🖼️ Testing Image Processing API"
echo "================================"

BASE_URL="http://localhost:3000"

# Check if service is running
if ! curl -s "$BASE_URL/health" > /dev/null; then
    echo "❌ Service not running. Please start with: npm run demo"
    exit 1
fi

echo "✅ Service is running"

# Test image processing endpoint
echo ""
echo "📡 Testing image processing endpoint..."

# Check if we have any test images
if [ -f "test-images/sample.jpg" ]; then
    echo "📷 Found sample image, testing..."
    curl -X POST "$BASE_URL/api/process/image" \
      -F "image=@test-images/sample.jpg" | jq '.'
else
    echo "📷 No sample image found. Here's how to test:"
    echo ""
    echo "1. Add an image file to test-images/ folder"
    echo "2. Run this command:"
    echo "   curl -X POST $BASE_URL/api/process/image -F \"image=@test-images/your-image.jpg\""
    echo ""
    echo "3. Or use the web interface at: $BASE_URL"
fi

echo ""
echo "🌐 Web Interface: $BASE_URL"
echo "📡 API Endpoint: $BASE_URL/api/process/image"
echo ""
echo "📋 Supported formats: JPEG, PNG, GIF, BMP, TIFF"
echo "📏 Max file size: 10MB"
