#!/bin/bash

# AI-Powered Amount Detection Service - Demo Script
# This script demonstrates the complete AI integration

echo "🤖 AI-Powered Amount Detection Service Demo"
echo "=========================================="
echo ""

# Check if .env file exists
if [ ! -f .env ]; then
    echo "❌ .env file not found. Please run ./setup.sh first."
    exit 1
fi

# Check if OpenAI API key is set
if ! grep -q "OPENAI_API_KEY=your_openai_api_key_here" .env && ! grep -q "OPENAI_API_KEY=$" .env; then
    echo "✅ OpenAI API key is configured"
    LLM_AVAILABLE=true
else
    echo "⚠️  OpenAI API key not configured. LLM features will be disabled."
    LLM_AVAILABLE=false
fi

echo ""
echo "🚀 Starting the demo application..."
echo ""

# Start the demo application
if [ "$LLM_AVAILABLE" = true ]; then
    echo "🎯 Full AI features enabled:"
    echo "   - Tesseract OCR for image processing"
    echo "   - OpenAI LLM for text enhancement"
    echo "   - AI-powered context classification"
else
    echo "🎯 Basic features enabled:"
    echo "   - Tesseract OCR for image processing"
    echo "   - Standard text processing"
fi

echo ""
echo "📱 Demo will be available at: http://localhost:3000"
echo "🔍 Health check: http://localhost:3000/health"
echo "📊 API status: http://localhost:3000/api/status"
echo ""
echo "Press Ctrl+C to stop the demo"
echo ""

# Start the demo
npm run demo
