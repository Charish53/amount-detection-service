# 🧪 API Testing Examples

## cURL Commands

### 1. Test Text Processing
```bash
curl -X POST http://localhost:3000/api/process/text \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Medical Bill\nPatient: John Doe\nTotal Amount: INR 1,250.00\nPaid: INR 500.00\nDue: INR 750.00"
  }'
```

### 2. Test Complex Medical Bill
```bash
curl -X POST http://localhost:3000/api/process/text \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Medical Bill - Dr. Smith Clinic\nPatient: John Doe\nDate: 2024-01-15\n\nServices:\n- Consultation: INR 500.00\n- Lab Tests: INR 750.00\n- Medication: INR 200.00\n\nSubtotal: INR 1,450.00\nInsurance Coverage: INR 300.00\nTotal Amount: INR 1,150.00\nPaid: INR 500.00\nDue: INR 650.00"
  }'
```

### 3. Test Prescription
```bash
curl -X POST http://localhost:3000/api/process/text \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Prescription\nPatient: Jane Smith\nDoctor: Dr. Johnson\n\nMedications:\n- Medicine A: ₹800.00\n- Medicine B: ₹600.00\n- Medicine C: ₹450.00\n\nTotal Cost: ₹1,850.00\nInsurance: ₹500.00\nCopay: ₹1,350.00"
  }'
```

### 4. Test Insurance Claim
```bash
curl -X POST http://localhost:3000/api/process/text \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Insurance Claim Form\nClaim Number: CLM-2024-001\nPatient: Robert Wilson\nProvider: City Hospital\n\nBilled Amount: $2,500.00\nAllowed Amount: $2,000.00\nDeductible: $200.00\nCoinsurance: $360.00\nPatient Responsibility: $560.00\nInsurance Payment: $1,440.00"
  }'
```

### 5. Test Service Status
```bash
curl -X GET http://localhost:3000/api/status
```

### 6. Test Health Check
```bash
curl -X GET http://localhost:3000/health
```

### 7. Test Error Handling (Empty Content)
```bash
curl -X POST http://localhost:3000/api/process/text \
  -H "Content-Type: application/json" \
  -d '{
    "content": ""
  }'
```

### 8. Test Error Handling (No Amounts)
```bash
curl -X POST http://localhost:3000/api/process/text \
  -H "Content-Type: application/json" \
  -d '{
    "content": "This is a document with no monetary amounts or currency symbols."
  }'
```

### 9. Test Batch Processing
```bash
curl -X POST http://localhost:3000/api/process/batch \
  -F 'textDocuments=["Medical Bill\nTotal: INR 1,000", "Prescription\nCost: ₹500"]'
```

### 10. Test Image Processing (if you have an image file)
```bash
curl -X POST http://localhost:3000/api/process/image \
  -F "image=@test-data/sample-medical-bill.jpg"
```

## Expected Responses

### Successful Text Processing Response:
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

### Service Status Response:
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

### Error Response:
```json
{
  "error": "Invalid request. Content must be a non-empty string."
}
```

## Testing Script

Create a test script to run all examples:

```bash
#!/bin/bash
# test-api.sh

BASE_URL="http://localhost:3000"

echo "🧪 Testing AI Amount Detection API"
echo "=================================="

echo "1. Testing Service Status..."
curl -s "$BASE_URL/api/status" | jq '.'

echo -e "\n2. Testing Health Check..."
curl -s "$BASE_URL/health" | jq '.'

echo -e "\n3. Testing Text Processing..."
curl -s -X POST "$BASE_URL/api/process/text" \
  -H "Content-Type: application/json" \
  -d '{"content": "Medical Bill\nTotal Amount: INR 1,250.00\nPaid: INR 500.00\nDue: INR 750.00"}' | jq '.'

echo -e "\n4. Testing Error Handling..."
curl -s -X POST "$BASE_URL/api/process/text" \
  -H "Content-Type: application/json" \
  -d '{"content": ""}' | jq '.'

echo -e "\n✅ All tests completed!"
```

## Postman Collection

```json
{
  "info": {
    "name": "AI Amount Detection API",
    "description": "Complete API collection for testing",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "variable": [
    {
      "key": "base_url",
      "value": "http://localhost:3000"
    }
  ],
  "item": [
    {
      "name": "Service Status",
      "request": {
        "method": "GET",
        "url": {
          "raw": "{{base_url}}/api/status",
          "host": ["{{base_url}}"],
          "path": ["api", "status"]
        }
      }
    },
    {
      "name": "Health Check",
      "request": {
        "method": "GET",
        "url": {
          "raw": "{{base_url}}/health",
          "host": ["{{base_url}}"],
          "path": ["health"]
        }
      }
    },
    {
      "name": "Process Text - Medical Bill",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"content\": \"Medical Bill\\nPatient: John Doe\\nTotal Amount: INR 1,250.00\\nPaid: INR 500.00\\nDue: INR 750.00\"\n}"
        },
        "url": {
          "raw": "{{base_url}}/api/process/text",
          "host": ["{{base_url}}"],
          "path": ["api", "process", "text"]
        }
      }
    },
    {
      "name": "Process Text - Prescription",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"content\": \"Prescription\\nPatient: Jane Smith\\nMedications:\\n- Medicine A: ₹800.00\\n- Medicine B: ₹600.00\\nTotal Cost: ₹1,400.00\"\n}"
        },
        "url": {
          "raw": "{{base_url}}/api/process/text",
          "host": ["{{base_url}}"],
          "path": ["api", "process", "text"]
        }
      }
    },
    {
      "name": "Process Text - Error Case",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"content\": \"\"\n}"
        },
        "url": {
          "raw": "{{base_url}}/api/process/text",
          "host": ["{{base_url}}"],
          "path": ["api", "process", "text"]
        }
      }
    }
  ]
}
```

## Demo Flow for Screen Recording

1. **Start Service**: `npm run demo`
2. **Show Service Status**: `curl http://localhost:3000/api/status`
3. **Test Text Processing**: Use medical bill example
4. **Test Error Handling**: Show empty content error
5. **Test Different Document Types**: Prescription, invoice, etc.
6. **Show Web Interface**: Open `http://localhost:3000`
7. **Test Image Processing**: Upload sample image (if available)
8. **Show Batch Processing**: Multiple documents at once

---

**Ready for testing! 🚀**
