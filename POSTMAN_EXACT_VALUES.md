# 📮 Complete Postman Setup - Key-Value Pairs

## 🚀 Quick Setup Instructions

### **Step 1: Start Service**
```bash
cd /home/charish/Plum/amount-detection-service
npm run demo
```

### **Step 2: Open Postman**
- Create new request
- Set method and URL
- Add headers and body as shown below

---

## 📋 **All API Requests with Exact Values**

### **1. Health Check**
```
Method: GET
URL: http://localhost:3000/health
Headers: None
Body: None
```

### **2. Service Status**
```
Method: GET
URL: http://localhost:3000/api/status
Headers: None
Body: None
```

---

## 🔄 **Complete Pipeline APIs**

### **3. Process Text Document**
```
Method: POST
URL: http://localhost:3000/api/process/text
Headers:
  Key: Content-Type
  Value: application/json

Body (raw JSON):
{
  "content": "Medical Bill\nTotal Amount: INR 1,250.00\nPaid: INR 500.00\nDue: INR 750.00"
}
```

### **4. Process Image Document**
```
Method: POST
URL: http://localhost:3000/api/process/image
Headers: None (Postman will set automatically)

Body (form-data):
  Key: image
  Value: [Select File] (upload your image)
  Type: File
```

### **5. Process Batch Documents**
```
Method: POST
URL: http://localhost:3000/api/process/batch
Headers: None (Postman will set automatically)

Body (form-data):
  Key: textDocuments
  Value: ["Medical Bill\nTotal: INR 1,000", "Prescription\nCost: ₹500"]
  Type: Text
```

---

## ⚙️ **Step-by-Step Pipeline APIs**

### **6. Step 1: OCR Text Extraction**
```
Method: POST
URL: http://localhost:3000/api/step/1/extract
Headers:
  Key: Content-Type
  Value: application/json

Body (raw JSON):
{
  "content": "Medical Bill\nTotal Amount: INR 1,2OO\nPaid: INR 1,OOO\nDue: INR 2OO",
  "type": "text"
}
```

### **7. Step 2: Numeric Normalization**
```
Method: POST
URL: http://localhost:3000/api/step/2/normalize
Headers:
  Key: Content-Type
  Value: application/json

Body (raw JSON):
{
  "rawText": "Medical Bill\nTotal Amount: INR 1,2OO\nPaid: INR 1,OOO\nDue: INR 2OO",
  "rawTokens": ["1,2OO", "1,OOO", "2OO"],
  "currencyHint": "INR",
  "confidence": 0.85
}
```

### **8. Step 3: Context Classification**
```
Method: POST
URL: http://localhost:3000/api/step/3/classify
Headers:
  Key: Content-Type
  Value: application/json

Body (raw JSON):
{
  "normalizedAmounts": [1200, 1000, 200],
  "normalizationConfidence": 0.82,
  "rawText": "Medical Bill\nTotal Amount: INR 1,2OO\nPaid: INR 1,OOO\nDue: INR 2OO",
  "rawTokens": ["1,2OO", "1,OOO", "2OO"],
  "currencyHint": "INR"
}
```

### **9. Step 4: Final Output Formatting**
```
Method: POST
URL: http://localhost:3000/api/step/4/format
Headers:
  Key: Content-Type
  Value: application/json

Body (raw JSON):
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

## 🧪 **Test Cases & Examples**

### **10. Medical Bill Example**
```
Method: POST
URL: http://localhost:3000/api/process/text
Headers:
  Key: Content-Type
  Value: application/json

Body (raw JSON):
{
  "content": "Medical Bill - Dr. Smith Clinic\nPatient: John Doe\nDate: 2024-01-15\n\nServices:\n- Consultation: INR 500.00\n- Lab Tests: INR 750.00\n- Medication: INR 200.00\n\nSubtotal: INR 1,450.00\nInsurance Coverage: INR 300.00\nTotal Amount: INR 1,150.00\nPaid: INR 500.00\nDue: INR 650.00"
}
```

### **11. Prescription Example**
```
Method: POST
URL: http://localhost:3000/api/process/text
Headers:
  Key: Content-Type
  Value: application/json

Body (raw JSON):
{
  "content": "Prescription\nPatient: Jane Smith\nDoctor: Dr. Johnson\n\nMedications:\n- Medicine A: ₹800.00\n- Medicine B: ₹600.00\n- Medicine C: ₹450.00\n\nTotal Cost: ₹1,850.00\nInsurance: ₹500.00\nCopay: ₹1,350.00"
}
```

### **12. Insurance Claim Example**
```
Method: POST
URL: http://localhost:3000/api/process/text
Headers:
  Key: Content-Type
  Value: application/json

Body (raw JSON):
{
  "content": "Insurance Claim Form\nClaim Number: CLM-2024-001\nPatient: Robert Wilson\nProvider: City Hospital\n\nBilled Amount: $2,500.00\nAllowed Amount: $2,000.00\nDeductible: $200.00\nCoinsurance: $360.00\nPatient Responsibility: $560.00\nInsurance Payment: $1,440.00"
}
```

### **13. OCR Error Test Case**
```
Method: POST
URL: http://localhost:3000/api/process/text
Headers:
  Key: Content-Type
  Value: application/json

Body (raw JSON):
{
  "content": "Medical Bill\nTotal Amount: INR 1,2OO\nPaid: INR 1,OOO\nDue: INR 2OO\nDiscount: INR 5OO"
}
```

### **14. Error Handling - Empty Content**
```
Method: POST
URL: http://localhost:3000/api/process/text
Headers:
  Key: Content-Type
  Value: application/json

Body (raw JSON):
{
  "content": ""
}
```

### **15. Error Handling - No Amounts**
```
Method: POST
URL: http://localhost:3000/api/process/text
Headers:
  Key: Content-Type
  Value: application/json

Body (raw JSON):
{
  "content": "This is a document with no monetary amounts or currency symbols."
}
```

---

## 🔧 **Postman Setup Step-by-Step**

### **For GET Requests (Health Check, Service Status)**
1. **Method**: Select `GET` from dropdown
2. **URL**: Paste the URL
3. **Headers**: None needed
4. **Body**: None needed
5. **Click Send**

### **For POST Requests with JSON Body**
1. **Method**: Select `POST` from dropdown
2. **URL**: Paste the URL
3. **Headers**: 
   - Click `Headers` tab
   - Add new header:
     - **Key**: `Content-Type`
     - **Value**: `application/json`
4. **Body**: 
   - Click `Body` tab
   - Select `raw` radio button
   - Select `JSON` from dropdown
   - Paste the JSON body
5. **Click Send**

### **For POST Requests with File Upload**
1. **Method**: Select `POST` from dropdown
2. **URL**: Paste the URL
3. **Headers**: None needed (Postman sets automatically)
4. **Body**: 
   - Click `Body` tab
   - Select `form-data` radio button
   - Add new field:
     - **Key**: `image`
     - **Type**: Select `File` from dropdown
     - **Value**: Click `Select Files` and choose your image
5. **Click Send**

### **For POST Requests with Form Data**
1. **Method**: Select `POST` from dropdown
2. **URL**: Paste the URL
3. **Headers**: None needed (Postman sets automatically)
4. **Body**: 
   - Click `Body` tab
   - Select `form-data` radio button
   - Add new field:
     - **Key**: `textDocuments`
     - **Type**: Select `Text` from dropdown
     - **Value**: Paste the array value
5. **Click Send**

---

## 📊 **Expected Response Examples**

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

---

## 🎯 **Quick Test Workflow**

### **1. Test Health**
- **Method**: GET
- **URL**: `http://localhost:3000/health`
- **Expected**: 200 OK with health status

### **2. Test Complete Pipeline**
- **Method**: POST
- **URL**: `http://localhost:3000/api/process/text`
- **Headers**: Content-Type: application/json
- **Body**: JSON with medical bill content
- **Expected**: Complete amount detection result

### **3. Test Step-by-Step**
- **Step 1**: Extract raw tokens
- **Step 2**: Normalize (fix OCR errors)
- **Step 3**: Classify by context
- **Step 4**: Format final output

---

## 🚨 **Common Issues & Solutions**

### **Service Not Running**
- **Error**: `ECONNREFUSED`
- **Solution**: Start service with `npm run demo`

### **Invalid JSON**
- **Error**: `400 Bad Request`
- **Solution**: Check JSON syntax in request body

### **Missing Fields**
- **Error**: `rawText and rawTokens are required`
- **Solution**: Ensure all required fields are provided

### **File Upload Issues**
- **Error**: `No image file provided`
- **Solution**: Check file type and size limits

---

## 🎉 **Ready to Test!**

All the exact key-value pairs and setup instructions are provided above. Just copy and paste into Postman:

✅ **15 API endpoints** with exact values  
✅ **Complete setup instructions** for each request type  
✅ **Expected responses** for validation  
✅ **Error handling** examples  
✅ **Step-by-step workflow** for testing  

Start with the Health Check and work your way through! 🚀
