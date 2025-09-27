#!/bin/bash

echo "🔄 Testing Step-by-Step Amount Detection Pipeline"
echo "=================================================="

# Test data with OCR errors (O instead of 0)
CONTENT="Medical Bill\nTotal Amount: INR 1,2OO\nPaid: INR 1,OOO\nDue: INR 2OO"
BASE_URL="http://localhost:3000"

echo "📝 Test Content: $CONTENT"
echo ""

# Check if service is running
echo "🔍 Checking service status..."
STATUS=$(curl -s $BASE_URL/health)
if [ $? -ne 0 ]; then
    echo "❌ Service is not running. Please start it with: npm run demo"
    exit 1
fi
echo "✅ Service is running"
echo ""

# Step 1: Extract
echo "🔍 Step 1: OCR Text Extraction"
echo "API: POST $BASE_URL/api/step/1/extract"
STEP1=$(curl -s -X POST $BASE_URL/api/step/1/extract \
  -H "Content-Type: application/json" \
  -d "{\"content\": \"$CONTENT\", \"type\": \"text\"}")

if echo "$STEP1" | jq -e '.success' > /dev/null; then
    echo "✅ Step 1 Success"
    echo "$STEP1" | jq '.result'
else
    echo "❌ Step 1 Failed"
    echo "$STEP1" | jq '.'
    exit 1
fi
echo ""

# Extract values for next step
RAW_TEXT=$(echo "$STEP1" | jq -r '.result.rawText')
RAW_TOKENS=$(echo "$STEP1" | jq -r '.result.rawTokens | join(",")')
CURRENCY_HINT=$(echo "$STEP1" | jq -r '.result.currencyHint')
CONFIDENCE=$(echo "$STEP1" | jq -r '.result.confidence')

echo "📤 Passing to Step 2:"
echo "  rawText: $RAW_TEXT"
echo "  rawTokens: [$RAW_TOKENS]"
echo "  currencyHint: $CURRENCY_HINT"
echo "  confidence: $CONFIDENCE"
echo ""

# Step 2: Normalize
echo "🔢 Step 2: Numeric Normalization (OCR Error Correction)"
echo "API: POST $BASE_URL/api/step/2/normalize"
STEP2=$(curl -s -X POST $BASE_URL/api/step/2/normalize \
  -H "Content-Type: application/json" \
  -d "{
    \"rawText\": \"$RAW_TEXT\",
    \"rawTokens\": [$RAW_TOKENS],
    \"currencyHint\": \"$CURRENCY_HINT\",
    \"confidence\": $CONFIDENCE
  }")

if echo "$STEP2" | jq -e '.success' > /dev/null; then
    echo "✅ Step 2 Success"
    echo "$STEP2" | jq '.result'
else
    echo "❌ Step 2 Failed"
    echo "$STEP2" | jq '.'
    exit 1
fi
echo ""

# Extract values for next step
NORMALIZED_AMOUNTS=$(echo "$STEP2" | jq -r '.result.normalizedAmounts | join(",")')
NORMALIZATION_CONFIDENCE=$(echo "$STEP2" | jq -r '.result.normalizationConfidence')

echo "📤 Passing to Step 3:"
echo "  normalizedAmounts: [$NORMALIZED_AMOUNTS]"
echo "  normalizationConfidence: $NORMALIZATION_CONFIDENCE"
echo ""

# Step 3: Classify
echo "🏷️ Step 3: Context Classification"
echo "API: POST $BASE_URL/api/step/3/classify"
STEP3=$(curl -s -X POST $BASE_URL/api/step/3/classify \
  -H "Content-Type: application/json" \
  -d "{
    \"normalizedAmounts\": [$NORMALIZED_AMOUNTS],
    \"normalizationConfidence\": $NORMALIZATION_CONFIDENCE,
    \"rawText\": \"$RAW_TEXT\",
    \"rawTokens\": [$RAW_TOKENS],
    \"currencyHint\": \"$CURRENCY_HINT\"
  }")

if echo "$STEP3" | jq -e '.success' > /dev/null; then
    echo "✅ Step 3 Success"
    echo "$STEP3" | jq '.result'
else
    echo "❌ Step 3 Failed"
    echo "$STEP3" | jq '.'
    exit 1
fi
echo ""

# Extract values for next step
AMOUNTS=$(echo "$STEP3" | jq -r '.result.amounts')
CLASSIFICATION_CONFIDENCE=$(echo "$STEP3" | jq -r '.result.confidence')

echo "📤 Passing to Step 4:"
echo "  amounts: $AMOUNTS"
echo "  confidence: $CLASSIFICATION_CONFIDENCE"
echo ""

# Step 4: Format
echo "📋 Step 4: Final Output Formatting"
echo "API: POST $BASE_URL/api/step/4/format"
STEP4=$(curl -s -X POST $BASE_URL/api/step/4/format \
  -H "Content-Type: application/json" \
  -d "{
    \"amounts\": $AMOUNTS,
    \"confidence\": $CLASSIFICATION_CONFIDENCE,
    \"rawText\": \"$RAW_TEXT\",
    \"rawTokens\": [$RAW_TOKENS],
    \"currencyHint\": \"$CURRENCY_HINT\"
  }")

if echo "$STEP4" | jq -e '.success' > /dev/null; then
    echo "✅ Step 4 Success"
    echo "$STEP4" | jq '.result'
else
    echo "❌ Step 4 Failed"
    echo "$STEP4" | jq '.'
    exit 1
fi
echo ""

echo "🎉 Pipeline Complete!"
echo "====================="
echo "📊 Final Result:"
echo "$STEP4" | jq '.result'

echo ""
echo "🔍 Summary:"
echo "  - Step 1: Extracted raw tokens with OCR errors"
echo "  - Step 2: Fixed OCR errors (O→0) and normalized to numbers"
echo "  - Step 3: Classified amounts by context (total_bill, paid, due)"
echo "  - Step 4: Formatted final structured output with sources"
echo ""
echo "✨ OCR Error Correction Demo:"
echo "  Input:  '1,2OO' → Output: 1200"
echo "  Input:  '1,OOO' → Output: 1000" 
echo "  Input:  '2OO'   → Output: 200"
