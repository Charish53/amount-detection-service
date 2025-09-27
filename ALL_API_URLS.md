# 📮 Complete API URLs for Postman Testing

## 🌐 Base URLs
- **Local Development**: `http://localhost:3000`
- **Public Demo (ngrok)**: `https://your-ngrok-url.ngrok.io`

---

## 📡 All API Endpoints

### **🔍 Service Status & Health**

#### 1. Health Check
```
GET http://localhost:3000/health
```

#### 2. Service Status
```
GET http://localhost:3000/api/status
```

---

### **🔄 Complete Pipeline APIs**

#### 3. Process Text Document
```
POST http://localhost:3000/api/process/text
Content-Type: application/json

{
  "content": "Medical Bill\nTotal Amount: INR 1,250.00\nPaid: INR 500.00\nDue: INR 750.00"
}
```

#### 4. Process Image Document
```
POST http://localhost:3000/api/process/image
Content-Type: multipart/form-data

Body (form-data):
- image: [Select File] (upload your image file)
```

#### 5. Process Batch Documents
```
POST http://localhost:3000/api/process/batch
Content-Type: multipart/form-data

Body (form-data):
- textDocuments: ["Medical Bill\nTotal: INR 1,000", "Prescription\nCost: ₹500"]
```

---

### **⚙️ Step-by-Step Pipeline APIs**

#### 6. Step 1: OCR Text Extraction
```
POST http://localhost:3000/api/step/1/extract
Content-Type: application/json

{
  "content": "Medical Bill\nTotal Amount: INR 1,2OO\nPaid: INR 1,OOO\nDue: INR 2OO",
  "type": "text"
}
```

#### 7. Step 2: Numeric Normalization
```
POST http://localhost:3000/api/step/2/normalize
Content-Type: application/json

{
  "rawText": "Medical Bill\nTotal Amount: INR 1,2OO\nPaid: INR 1,OOO\nDue: INR 2OO",
  "rawTokens": ["1,2OO", "1,OOO", "2OO"],
  "currencyHint": "INR",
  "confidence": 0.85
}
```

#### 8. Step 3: Context Classification
```
POST http://localhost:3000/api/step/3/classify
Content-Type: application/json

{
  "normalizedAmounts": [1200, 1000, 200],
  "normalizationConfidence": 0.82,
  "rawText": "Medical Bill\nTotal Amount: INR 1,2OO\nPaid: INR 1,OOO\nDue: INR 2OO",
  "rawTokens": ["1,2OO", "1,OOO", "2OO"],
  "currencyHint": "INR"
}
```

#### 9. Step 4: Final Output Formatting
```
POST http://localhost:3000/api/step/4/format
Content-Type: application/json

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

---

## 🧪 Test Cases & Examples

### **Medical Bill Example**
```
POST http://localhost:3000/api/process/text
Content-Type: application/json

{
  "content": "Medical Bill - Dr. Smith Clinic\nPatient: John Doe\nDate: 2024-01-15\n\nServices:\n- Consultation: INR 500.00\n- Lab Tests: INR 750.00\n- Medication: INR 200.00\n\nSubtotal: INR 1,450.00\nInsurance Coverage: INR 300.00\nTotal Amount: INR 1,150.00\nPaid: INR 500.00\nDue: INR 650.00"
}
```

### **Prescription Example**
```
POST http://localhost:3000/api/process/text
Content-Type: application/json

{
  "content": "Prescription\nPatient: Jane Smith\nDoctor: Dr. Johnson\n\nMedications:\n- Medicine A: ₹800.00\n- Medicine B: ₹600.00\n- Medicine C: ₹450.00\n\nTotal Cost: ₹1,850.00\nInsurance: ₹500.00\nCopay: ₹1,350.00"
}
```

### **Insurance Claim Example**
```
POST http://localhost:3000/api/process/text
Content-Type: application/json

{
  "content": "Insurance Claim Form\nClaim Number: CLM-2024-001\nPatient: Robert Wilson\nProvider: City Hospital\n\nBilled Amount: $2,500.00\nAllowed Amount: $2,000.00\nDeductible: $200.00\nCoinsurance: $360.00\nPatient Responsibility: $560.00\nInsurance Payment: $1,440.00"
}
```

### **OCR Error Test Case**
```
POST http://localhost:3000/api/process/text
Content-Type: application/json

{
  "content": "Medical Bill\nTotal Amount: INR 1,2OO\nPaid: INR 1,OOO\nDue: INR 2OO\nDiscount: INR 5OO"
}
```

### **Error Handling - Empty Content**
```
POST http://localhost:3000/api/process/text
Content-Type: application/json

{
  "content": ""
}
```

### **Error Handling - No Amounts**
```
POST http://localhost:3000/api/process/text
Content-Type: application/json

{
  "content": "This is a document with no monetary amounts or currency symbols."
}
```

---

## 🎯 Quick Copy-Paste URLs for Postman

### **GET Requests**
```
http://localhost:3000/health
http://localhost:3000/api/status
```

### **POST Requests - Complete Pipeline**
```
http://localhost:3000/api/process/text
http://localhost:3000/api/process/image
http://localhost:3000/api/process/batch
```

### **POST Requests - Step-by-Step**
```
http://localhost:3000/api/step/1/extract
http://localhost:3000/api/step/2/normalize
http://localhost:3000/api/step/3/classify
http://localhost:3000/api/step/4/format
```

---

## 🔧 Postman Setup Instructions

### **Method 1: Manual Setup**
1. Open Postman
2. Create new request
3. Copy URL from above
4. Set method (GET/POST)
5. Add headers if needed
6. Add body for POST requests
7. Click Send

### **Method 2: Import Collection**
1. Download `postman-collection.json` from the project
2. In Postman: Import → Upload Files
3. Select the JSON file
4. All requests will be imported automatically

---

## 📊 Expected Response Examples

### **Health Check Response**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "services": {
    "ocr": "available",
    "llm": "available",
    "amountDetection": "available"
  }
}
```

### **Service Status Response**
```json
{
  "services": {
    "ocr": {
      "available": true,
      "type": "tesseract",
      "language": "eng"
    },
    "llm": {
      "available": true,
      "type": "openai",
      "model": "gpt-3.5-turbo"
    },
    "amountDetection": {
      "available": true,
      "confidenceThreshold": "0.2"
    }
  },
  "environment": "development"
}
```

### **Text Processing Response**
```json
{
  "success": true,
  "result": {
    "currency": "INR",
    "amounts": [
      {
        "type": "total_bill",
        "value": 1250,
        "source": "text: 'Total Amount: INR 1,250.00'"
      },
      {
        "type": "paid",
        "value": 500,
        "source": "text: 'Paid: INR 500.00'"
      },
      {
        "type": "due",
        "value": 750,
        "source": "text: 'Due: INR 750.00'"
      }
    ],
    "status": "ok",
    "overallConfidence": 0.85
  },
  "processedAt": "2024-01-15T10:30:00.000Z"
}
```

### **Step 1 Response**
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

### **Step 2 Response**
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

## 🚀 Quick Test Workflow

### **1. Start Service**
```bash
cd /home/charish/Plum/amount-detection-service
npm run demo
```

### **2. Test Health**
- URL: `http://localhost:3000/health`
- Method: GET
- Expected: 200 OK with health status

### **3. Test Complete Pipeline**
- URL: `http://localhost:3000/api/process/text`
- Method: POST
- Body: JSON with medical bill content
- Expected: Complete amount detection result

### **4. Test Step-by-Step**
- Step 1: Extract raw tokens
- Step 2: Normalize (fix OCR errors)
- Step 3: Classify by context
- Step 4: Format final output

---

## 🎯 Pro Tips

### **For Image Testing**
- Use `http://localhost:3000/api/process/image`
- Set Content-Type to `multipart/form-data`
- Upload image file in form-data body

### **For Batch Testing**
- Use `http://localhost:3000/api/process/batch`
- Send multiple documents at once
- Get array of results

### **For OCR Error Testing**
- Use content with letter O instead of digit 0
- Example: `"Total Amount: INR 1,2OO"`
- Watch Step 2 correct it to `1200`

All URLs are ready to copy-paste into Postman! 🚀
