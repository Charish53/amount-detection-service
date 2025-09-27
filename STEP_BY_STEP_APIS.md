# 🔄 Step-by-Step API Calls for Amount Detection Pipeline

## 📋 Overview

The amount detection service now provides individual API endpoints for each step of the processing pipeline, allowing you to:

1. **Step 1**: Extract raw text and tokens from documents
2. **Step 2**: Normalize OCR digit errors and convert to numbers  
3. **Step 3**: Classify amounts by context (total_bill, paid, due, etc.)
4. **Step 4**: Format final structured output

## 🌐 Base URLs

- **Local Development**: `http://localhost:3000`
- **Public Demo**: `https://your-ngrok-url.ngrok.io`

---

## 📡 Individual Step APIs

### **Step 1: OCR Text Extraction**
**Endpoint**: `POST /api/step/1/extract`

**Purpose**: Extracts raw text from documents and identifies numeric tokens

**Input**:
```json
{
  "content": "Medical Bill\nTotal Amount: INR 1,2OO\nPaid: INR 1,OOO\nDue: INR 2OO",
  "type": "text"
}
```

**API Call**:
```bash
curl -X POST http://localhost:3000/api/step/1/extract \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Medical Bill\nTotal Amount: INR 1,2OO\nPaid: INR 1,OOO\nDue: INR 2OO",
    "type": "text"
  }'
```

**Expected Output**:
```json
{
  "step": 1,
  "stepName": "OCR Text Extraction",
  "success": true,
  "result": {
    "rawText": "Medical Bill\nTotal Amount: INR 1,2OO\nPaid: INR 1,OOO\nDue: INR 2OO",
    "rawTokens": ["1,2OO", "1,OOO", "2OO"],
    "currencyHint": "INR",
    "confidence": 0.85,
    "status": "ok"
  },
  "processedAt": "2024-01-15T10:30:00.000Z"
}
```

---

### **Step 2: Numeric Normalization**
**Endpoint**: `POST /api/step/2/normalize`

**Purpose**: Fixes OCR digit errors and converts tokens to normalized numbers

**Input** (using output from Step 1):
```json
{
  "rawText": "Medical Bill\nTotal Amount: INR 1,2OO\nPaid: INR 1,OOO\nDue: INR 2OO",
  "rawTokens": ["1,2OO", "1,OOO", "2OO"],
  "currencyHint": "INR",
  "confidence": 0.85
}
```

**API Call**:
```bash
curl -X POST http://localhost:3000/api/step/2/normalize \
  -H "Content-Type: application/json" \
  -d '{
    "rawText": "Medical Bill\nTotal Amount: INR 1,2OO\nPaid: INR 1,OOO\nDue: INR 2OO",
    "rawTokens": ["1,2OO", "1,OOO", "2OO"],
    "currencyHint": "INR",
    "confidence": 0.85
  }'
```

**Expected Output**:
```json
{
  "step": 2,
  "stepName": "Numeric Normalization",
  "success": true,
  "result": {
    "normalizedAmounts": [1200, 1000, 200],
    "normalizationConfidence": 0.82,
    "rawText": "Medical Bill\nTotal Amount: INR 1,2OO\nPaid: INR 1,OOO\nDue: INR 2OO",
    "rawTokens": ["1,2OO", "1,OOO", "2OO"],
    "currencyHint": "INR",
    "status": "ok"
  },
  "processedAt": "2024-01-15T10:30:00.000Z"
}
```

---

### **Step 3: Context Classification**
**Endpoint**: `POST /api/step/3/classify`

**Purpose**: Classifies amounts by context (total_bill, paid, due, etc.)

**Input** (using output from Step 2):
```json
{
  "normalizedAmounts": [1200, 1000, 200],
  "normalizationConfidence": 0.82,
  "rawText": "Medical Bill\nTotal Amount: INR 1,2OO\nPaid: INR 1,OOO\nDue: INR 2OO",
  "rawTokens": ["1,2OO", "1,OOO", "2OO"],
  "currencyHint": "INR"
}
```

**API Call**:
```bash
curl -X POST http://localhost:3000/api/step/3/classify \
  -H "Content-Type: application/json" \
  -d '{
    "normalizedAmounts": [1200, 1000, 200],
    "normalizationConfidence": 0.82,
    "rawText": "Medical Bill\nTotal Amount: INR 1,2OO\nPaid: INR 1,OOO\nDue: INR 2OO",
    "rawTokens": ["1,2OO", "1,OOO", "2OO"],
    "currencyHint": "INR"
  }'
```

**Expected Output**:
```json
{
  "step": 3,
  "stepName": "Context Classification",
  "success": true,
  "result": {
    "amounts": [
      {"type": "total_bill", "value": 1200},
      {"type": "paid", "value": 1000},
      {"type": "due", "value": 200}
    ],
    "confidence": 0.80,
    "rawText": "Medical Bill\nTotal Amount: INR 1,2OO\nPaid: INR 1,OOO\nDue: INR 2OO",
    "rawTokens": ["1,2OO", "1,OOO", "2OO"],
    "currencyHint": "INR",
    "status": "ok"
  },
  "processedAt": "2024-01-15T10:30:00.000Z"
}
```

---

### **Step 4: Final Output Formatting**
**Endpoint**: `POST /api/step/4/format`

**Purpose**: Creates final structured output with source information

**Input** (using output from Step 3):
```json
{
  "amounts": [
    {"type": "total_bill", "value": 1200},
    {"type": "paid", "value": 1000},
    {"type": "due", "value": 200}
  ],
  "confidence": 0.80,
  "rawText": "Medical Bill\nTotal Amount: INR 1,2OO\nPaid: INR 1,OOO\nDue: INR 2OO",
  "rawTokens": ["1,2OO", "1,OOO", "2OO"],
  "currencyHint": "INR"
}
```

**API Call**:
```bash
curl -X POST http://localhost:3000/api/step/4/format \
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
  }'
```

**Expected Output**:
```json
{
  "step": 4,
  "stepName": "Final Output Formatting",
  "success": true,
  "result": {
    "currency": "INR",
    "amounts": [
      {
        "type": "total_bill",
        "value": 1200,
        "source": "text: 'Total Amount: INR 1,2OO'"
      },
      {
        "type": "paid",
        "value": 1000,
        "source": "text: 'Paid: INR 1,OOO'"
      },
      {
        "type": "due",
        "value": 200,
        "source": "text: 'Due: INR 2OO'"
      }
    ],
    "status": "ok",
    "overallConfidence": 0.82
  },
  "processedAt": "2024-01-15T10:30:00.000Z"
}
```

---

## 🔄 Complete Pipeline Example

Here's how to run all steps sequentially:

### **Step 1: Extract**
```bash
STEP1_RESPONSE=$(curl -s -X POST http://localhost:3000/api/step/1/extract \
  -H "Content-Type: application/json" \
  -d '{"content": "Medical Bill\nTotal Amount: INR 1,2OO\nPaid: INR 1,OOO\nDue: INR 2OO", "type": "text"}')
echo "Step 1 Result: $STEP1_RESPONSE"
```

### **Step 2: Normalize**
```bash
STEP2_RESPONSE=$(curl -s -X POST http://localhost:3000/api/step/2/normalize \
  -H "Content-Type: application/json" \
  -d '{
    "rawText": "Medical Bill\nTotal Amount: INR 1,2OO\nPaid: INR 1,OOO\nDue: INR 2OO",
    "rawTokens": ["1,2OO", "1,OOO", "2OO"],
    "currencyHint": "INR",
    "confidence": 0.85
  }')
echo "Step 2 Result: $STEP2_RESPONSE"
```

### **Step 3: Classify**
```bash
STEP3_RESPONSE=$(curl -s -X POST http://localhost:3000/api/step/3/classify \
  -H "Content-Type: application/json" \
  -d '{
    "normalizedAmounts": [1200, 1000, 200],
    "normalizationConfidence": 0.82,
    "rawText": "Medical Bill\nTotal Amount: INR 1,2OO\nPaid: INR 1,OOO\nDue: INR 2OO",
    "rawTokens": ["1,2OO", "1,OOO", "2OO"],
    "currencyHint": "INR"
  }')
echo "Step 3 Result: $STEP3_RESPONSE"
```

### **Step 4: Format**
```bash
STEP4_RESPONSE=$(curl -s -X POST http://localhost:3000/api/step/4/format \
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
  }')
echo "Step 4 Result: $STEP4_RESPONSE"
```

---

## 🧪 Test Script

Create a test script to run all steps:

```bash
#!/bin/bash

echo "🔄 Testing Step-by-Step Amount Detection Pipeline"
echo "=================================================="

# Test data
CONTENT="Medical Bill\nTotal Amount: INR 1,2OO\nPaid: INR 1,OOO\nDue: INR 2OO"
BASE_URL="http://localhost:3000"

echo "📝 Test Content: $CONTENT"
echo ""

# Step 1: Extract
echo "🔍 Step 1: OCR Text Extraction"
STEP1=$(curl -s -X POST $BASE_URL/api/step/1/extract \
  -H "Content-Type: application/json" \
  -d "{\"content\": \"$CONTENT\", \"type\": \"text\"}")
echo "$STEP1" | jq '.'
echo ""

# Extract values for next step
RAW_TEXT=$(echo "$STEP1" | jq -r '.result.rawText')
RAW_TOKENS=$(echo "$STEP1" | jq -r '.result.rawTokens | join(",")')
CURRENCY_HINT=$(echo "$STEP1" | jq -r '.result.currencyHint')
CONFIDENCE=$(echo "$STEP1" | jq -r '.result.confidence')

# Step 2: Normalize
echo "🔢 Step 2: Numeric Normalization"
STEP2=$(curl -s -X POST $BASE_URL/api/step/2/normalize \
  -H "Content-Type: application/json" \
  -d "{
    \"rawText\": \"$RAW_TEXT\",
    \"rawTokens\": [$RAW_TOKENS],
    \"currencyHint\": \"$CURRENCY_HINT\",
    \"confidence\": $CONFIDENCE
  }")
echo "$STEP2" | jq '.'
echo ""

# Extract values for next step
NORMALIZED_AMOUNTS=$(echo "$STEP2" | jq -r '.result.normalizedAmounts | join(",")')
NORMALIZATION_CONFIDENCE=$(echo "$STEP2" | jq -r '.result.normalizationConfidence')

# Step 3: Classify
echo "🏷️ Step 3: Context Classification"
STEP3=$(curl -s -X POST $BASE_URL/api/step/3/classify \
  -H "Content-Type: application/json" \
  -d "{
    \"normalizedAmounts\": [$NORMALIZED_AMOUNTS],
    \"normalizationConfidence\": $NORMALIZATION_CONFIDENCE,
    \"rawText\": \"$RAW_TEXT\",
    \"rawTokens\": [$RAW_TOKENS],
    \"currencyHint\": \"$CURRENCY_HINT\"
  }")
echo "$STEP3" | jq '.'
echo ""

# Extract values for next step
AMOUNTS=$(echo "$STEP3" | jq -r '.result.amounts')
CLASSIFICATION_CONFIDENCE=$(echo "$STEP3" | jq -r '.result.confidence')

# Step 4: Format
echo "📋 Step 4: Final Output Formatting"
STEP4=$(curl -s -X POST $BASE_URL/api/step/4/format \
  -H "Content-Type: application/json" \
  -d "{
    \"amounts\": $AMOUNTS,
    \"confidence\": $CLASSIFICATION_CONFIDENCE,
    \"rawText\": \"$RAW_TEXT\",
    \"rawTokens\": [$RAW_TOKENS],
    \"currencyHint\": \"$CURRENCY_HINT\"
  }")
echo "$STEP4" | jq '.'
echo ""

echo "✅ Pipeline Complete!"
```

---

## 🚀 Quick Start

1. **Start the service**:
```bash
cd /home/charish/Plum/amount-detection-service
npm run demo
```

2. **Test individual steps**:
```bash
# Test Step 1
curl -X POST http://localhost:3000/api/step/1/extract \
  -H "Content-Type: application/json" \
  -d '{"content": "Medical Bill\nTotal: INR 1,2OO", "type": "text"}'

# Test Step 2  
curl -X POST http://localhost:3000/api/step/2/normalize \
  -H "Content-Type: application/json" \
  -d '{"rawText": "Medical Bill\nTotal: INR 1,2OO", "rawTokens": ["1,2OO"], "currencyHint": "INR"}'

# And so on...
```

3. **Run complete pipeline**:
```bash
curl -X POST http://localhost:3000/api/process/text \
  -H "Content-Type: application/json" \
  -d '{"content": "Medical Bill\nTotal Amount: INR 1,2OO\nPaid: INR 1,OOO\nDue: INR 2OO"}'
```

---

## 📊 Error Handling

Each step API returns consistent error responses:

```json
{
  "step": 2,
  "stepName": "Numeric Normalization", 
  "error": "Failed to process Step 2",
  "message": "rawText and rawTokens are required"
}
```

## 🔧 Status Codes

- **200**: Success
- **400**: Bad Request (missing required fields)
- **500**: Internal Server Error

---

## 🎯 Use Cases

### **Debugging Pipeline Issues**
- Test individual steps to isolate problems
- Verify OCR extraction quality
- Check normalization accuracy
- Validate classification logic

### **Custom Processing**
- Skip certain steps
- Modify intermediate results
- Add custom processing between steps
- Integrate with external systems

### **Development & Testing**
- Unit test individual components
- Performance benchmarking
- A/B testing different strategies
- Gradual rollout of new features
