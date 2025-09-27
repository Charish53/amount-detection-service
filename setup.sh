#!/bin/bash

# AI-Powered Amount Detection Service Setup Script
# This script sets up the complete environment for the AI integration demo

echo "🚀 Setting up AI-Powered Amount Detection Service..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js (v16 or higher) first."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 16 ]; then
    echo "❌ Node.js version 16 or higher is required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js version: $(node -v)"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo "✅ Dependencies installed successfully"

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cp .env.example .env
    echo "✅ .env file created. Please update it with your API keys."
    echo "🔑 Don't forget to add your OpenAI API key to the .env file!"
else
    echo "✅ .env file already exists"
fi

# Build the project
echo "🔨 Building the project..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Build failed"
    exit 1
fi

echo "✅ Project built successfully"

# Run tests
echo "🧪 Running tests..."
npm test

if [ $? -ne 0 ]; then
    echo "⚠️  Some tests failed, but continuing with setup..."
fi

echo ""
echo "🎉 Setup completed successfully!"
echo ""
echo "📋 Next steps:"
echo "1. Update the .env file with your OpenAI API key"
echo "2. Run the demo: npm run demo"
echo "3. Open http://localhost:3000 in your browser"
echo ""
echo "🔧 Available commands:"
echo "  npm run demo     - Start the demo application"
echo "  npm run dev      - Start development server"
echo "  npm run build    - Build the project"
echo "  npm test         - Run tests"
echo "  npm run lint     - Check for linting errors"
echo ""
echo "📚 Documentation:"
echo "  - README.md contains detailed usage instructions"
echo "  - API documentation available at /api/status when running"
echo ""
echo "🤖 AI Features:"
echo "  - Tesseract OCR for image text extraction"
echo "  - OpenAI LLM for text enhancement and context classification"
echo "  - Enhanced amount detection with confidence scoring"
echo ""
echo "Happy coding! 🚀"
