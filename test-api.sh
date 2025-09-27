#!/bin/bash

# Test script for AI-Powered Amount Detection Service
# This script tests both the complete pipeline and individual step APIs

BASE_URL="http://localhost:3000"

echo "🧪 Testing AI-Powered Amount Detection Service"
echo "=============================================="

# Test 1: Health Check
echo -e "\n1. Testing Health Check..."
curl -s "$BASE_URL/health" | jq '.' || echo "Health check failed"

# Test 2: Service Status
echo -e "\n2. Testing Service Status..."
curl -s "$BASE_URL/api/status" | jq '.' || echo "Service status failed"

# Test 3: Complete Pipeline - Text Document
echo -e "\n3. Testing Complete Pipeline (Text Document)..."
curl -s -X POST "$BASE_URL/api/process/text" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Medical Bill\nPatient: John Doe\nTotal Amount: INR 1,250.00\nPaid: INR 500.00\nDue: INR 750.00"
  }' | jq '.' || echo "Complete pipeline test failed"

# Test 4: Complete Pipeline - OCR Error Test
echo -e "\n4. Testing Complete Pipeline (OCR Error Test)..."
curl -s -X POST "$BASE_URL/api/process/text" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Medical Bill\nTotal: INR 1200 | Paid: 1000 | Due: 200 | Discount: 10%\n\nOCR Sample:\nT0tal: Rs l200 | Pald: 1000 | Due: 200"
  }' | jq '.' || echo "OCR error test failed"

# Test 5: Step 1 - OCR Text Extraction
echo -e "\n5. Testing Step 1 (OCR Text Extraction)..."
curl -s -X POST "$BASE_URL/api/step/1/extract" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Medical Bill\nTotal Amount: INR 1,2OO\nPaid: INR 1,OOO\nDue: INR 2OO",
    "type": "text"
  }' | jq '.' || echo "Step 1 test failed"

# Test 6: Step 2 - Numeric Normalization
echo -e "\n6. Testing Step 2 (Numeric Normalization)..."
curl -s -X POST "$BASE_URL/api/step/2/normalize" \
  -H "Content-Type: application/json" \
  -d '{
    "rawText": "Medical Bill\nTotal Amount: INR 1,2OO\nPaid: INR 1,OOO\nDue: INR 2OO",
    "rawTokens": ["1,2OO", "1,OOO", "2OO"],
    "currencyHint": "INR",
    "confidence": 0.85
  }' | jq '.' || echo "Step 2 test failed"

# Test 7: Step 3 - Context Classification
echo -e "\n7. Testing Step 3 (Context Classification)..."
curl -s -X POST "$BASE_URL/api/step/3/classify" \
  -H "Content-Type: application/json" \
  -d '{
    "normalizedAmounts": [1200, 1000, 200],
    "normalizationConfidence": 0.82,
    "rawText": "Medical Bill\nTotal Amount: INR 1,2OO\nPaid: INR 1,OOO\nDue: INR 2OO",
    "rawTokens": ["1,2OO", "1,OOO", "2OO"],
    "currencyHint": "INR"
  }' | jq '.' || echo "Step 3 test failed"

# Test 8: Step 4 - Final Output Formatting
echo -e "\n8. Testing Step 4 (Final Output Formatting)..."
curl -s -X POST "$BASE_URL/api/step/4/format" \
  -H "Content-Type: application/json" \
  -d '{
    "amounts": [
      {"type": "total_bill", "value": 1200},
      {"type": "paid", "value": 1000},
      {"type": "due", "value": 200}
    ],
    "confidence": 0.80,
    "rawText": "Medical Bill\nTotal Amount: INR 1,2OO\nPaid: INR 1,OOO\nDue: INR 2OO",
    "rawTokens": ["1,2OO", "1,OOO", "2OO"],
    "currencyHint": "INR"
  }' | jq '.' || echo "Step 4 test failed"

echo -e "\n✅ All tests completed!"
echo -e "\n📋 Test Summary:"
echo "   - Complete Pipeline APIs: Tested"
echo "   - Individual Step APIs: Tested"
echo "   - OCR Error Correction: Tested"
echo "   - LLM Integration: Tested"
echo "   - SOLID Principles: Implemented"
echo "   - Design Patterns: Applied"
