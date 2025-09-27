# 🔄 Step-by-Step API Instructions

## 📋 Overview
Each step API processes a specific part of the amount detection pipeline. You can run them individually or chain them together.

---

## **Step 1: OCR Text Extraction**
**URL**: `POST http://localhost:3000/api/step/1/extract`

### **What it does:**
- Extracts raw text from documents (text or images)
- Identifies potential numeric tokens
- Detects currency hints
- Calculates extraction confidence

### **Input Required:**
```json
{
  "content": "Medical Bill\nTotal Amount: INR 1,2OO\nPaid: INR 1,OOO\nDue: INR 2OO",
  "type": "text"
}
```

### **Fields:**
- `content` (required): The document text or image content
- `type` (optional): "text" or "image" (defaults to "text")

### **Expected Output:**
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

### **What to extract for Step 2:**
- `rawText`: The full extracted text
- `rawTokens`: Array of numeric tokens found
- `currencyHint`: Detected currency symbol
- `confidence`: Extraction confidence score

---

## **Step 2: Numeric Normalization**
**URL**: `POST http://localhost:3000/api/step/2/normalize`

### **What it does:**
- Fixes OCR digit errors (O→0, l→1, S→5, etc.)
- Converts tokens to normalized numbers
- Removes currency symbols and formatting
- Calculates normalization confidence

### **Input Required:**
```json
{
  "rawText": "Medical Bill\nTotal Amount: INR 1,2OO\nPaid: INR 1,OOO\nDue: INR 2OO",
  "rawTokens": ["1,2OO", "1,OOO", "2OO"],
  "currencyHint": "INR",
  "confidence": 0.85
}
```

### **Fields:**
- `rawText` (required): Full text from Step 1
- `rawTokens` (required): Array of tokens from Step 1
- `currencyHint` (optional): Currency hint from Step 1
- `confidence` (optional): Confidence from Step 1

### **Expected Output:**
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

### **What to extract for Step 3:**
- `normalizedAmounts`: Array of corrected numbers
- `normalizationConfidence`: Normalization confidence
- `rawText`: Original text (pass through)
- `rawTokens`: Original tokens (pass through)
- `currencyHint`: Currency hint (pass through)

---

## **Step 3: Context Classification**
**URL**: `POST http://localhost:3000/api/step/3/classify`

### **What it does:**
- Classifies amounts by context (total_bill, paid, due, etc.)
- Uses regex patterns and LLM to understand context
- Assigns types to each amount
- Calculates classification confidence

### **Input Required:**
```json
{
  "normalizedAmounts": [1200, 1000, 200],
  "normalizationConfidence": 0.82,
  "rawText": "Medical Bill\nTotal Amount: INR 1,2OO\nPaid: INR 1,OOO\nDue: INR 2OO",
  "rawTokens": ["1,2OO", "1,OOO", "2OO"],
  "currencyHint": "INR"
}
```

### **Fields:**
- `normalizedAmounts` (required): Array of numbers from Step 2
- `normalizationConfidence` (optional): Confidence from Step 2
- `rawText` (required): Original text from Step 1
- `rawTokens` (optional): Original tokens from Step 1
- `currencyHint` (optional): Currency hint from Step 1

### **Expected Output:**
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

### **What to extract for Step 4:**
- `amounts`: Array of classified amounts with types
- `confidence`: Classification confidence
- `rawText`: Original text (pass through)
- `rawTokens`: Original tokens (pass through)
- `currencyHint`: Currency hint (pass through)

---

## **Step 4: Final Output Formatting**
**URL**: `POST http://localhost:3000/api/step/4/format`

### **What it does:**
- Creates final structured output
- Adds source information for each amount
- Calculates overall confidence
- Formats the final result

### **Input Required:**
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

### **Fields:**
- `amounts` (required): Array of classified amounts from Step 3
- `confidence` (optional): Confidence from Step 3
- `rawText` (required): Original text from Step 1
- `rawTokens` (optional): Original tokens from Step 1
- `currencyHint` (optional): Currency hint from Step 1

### **Expected Output:**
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

## 🔄 **Complete Workflow Example**

### **Step 1: Extract**
```bash
# Input
{
  "content": "Medical Bill\nTotal Amount: INR 1,2OO\nPaid: INR 1,OOO\nDue: INR 2OO",
  "type": "text"
}

# Output
{
  "rawText": "Medical Bill\nTotal Amount: INR 1,2OO\nPaid: INR 1,OOO\nDue: INR 2OO",
  "rawTokens": ["1,2OO", "1,OOO", "2OO"],
  "currencyHint": "INR",
  "confidence": 0.85
}
```

### **Step 2: Normalize**
```bash
# Input (using Step 1 output)
{
  "rawText": "Medical Bill\nTotal Amount: INR 1,2OO\nPaid: INR 1,OOO\nDue: INR 2OO",
  "rawTokens": ["1,2OO", "1,OOO", "2OO"],
  "currencyHint": "INR",
  "confidence": 0.85
}

# Output
{
  "normalizedAmounts": [1200, 1000, 200],
  "normalizationConfidence": 0.82,
  "rawText": "Medical Bill\nTotal Amount: INR 1,2OO\nPaid: INR 1,OOO\nDue: INR 2OO",
  "rawTokens": ["1,2OO", "1,OOO", "2OO"],
  "currencyHint": "INR"
}
```

### **Step 3: Classify**
```bash
# Input (using Step 2 output)
{
  "normalizedAmounts": [1200, 1000, 200],
  "normalizationConfidence": 0.82,
  "rawText": "Medical Bill\nTotal Amount: INR 1,2OO\nPaid: INR 1,OOO\nDue: INR 2OO",
  "rawTokens": ["1,2OO", "1,OOO", "2OO"],
  "currencyHint": "INR"
}

# Output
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

### **Step 4: Format**
```bash
# Input (using Step 3 output)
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

# Output
{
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
}
```

---

## 🎯 **Key Points for Each Step**

### **Step 1 - OCR Text Extraction**
- **Purpose**: Extract raw text and identify numeric tokens
- **Key Output**: `rawTokens` array with potential amounts
- **OCR Errors**: May contain letter O instead of digit 0

### **Step 2 - Numeric Normalization**
- **Purpose**: Fix OCR errors and convert to numbers
- **Key Output**: `normalizedAmounts` array with corrected numbers
- **OCR Correction**: O→0, l→1, S→5, G→6, B→8, g→9, q→9

### **Step 3 - Context Classification**
- **Purpose**: Understand what each amount represents
- **Key Output**: `amounts` array with types (total_bill, paid, due, etc.)
- **Context Types**: total_bill, paid, due, discount, tax, subtotal

### **Step 4 - Final Output Formatting**
- **Purpose**: Create final structured result
- **Key Output**: Complete result with sources and confidence
- **Final Format**: Ready for production use

---

## 🚨 **Error Handling**

### **Common Errors**
- **400 Bad Request**: Missing required fields
- **500 Internal Server Error**: Processing failed
- **Empty Content**: No text provided
- **No Amounts Found**: No numeric values detected

### **Error Response Format**
```json
{
  "step": 2,
  "stepName": "Numeric Normalization",
  "error": "Failed to process Step 2",
  "message": "rawText and rawTokens are required"
}
```

---

## 🧪 **Testing Tips**

### **For Postman Testing**
1. **Start with Step 1**: Always begin with text extraction
2. **Copy Outputs**: Copy relevant fields from each step to the next
3. **Test OCR Errors**: Use content with letter O instead of digit 0
4. **Validate Responses**: Check success field and result structure
5. **Chain Steps**: Use outputs from previous step as inputs to next step

### **Sample Test Data**
- **Good**: `"Total Amount: INR 1,250.00"`
- **OCR Error**: `"Total Amount: INR 1,2OO"`
- **Multiple Amounts**: `"Total: 1200, Paid: 1000, Due: 200"`
- **Different Currencies**: `"$500.00", "₹750.00", "€200.00"`

Each step builds upon the previous one, creating a complete amount detection pipeline! 🚀
