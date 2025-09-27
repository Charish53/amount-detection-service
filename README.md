# 🤖 AI-Powered Amount Detection Service

A production-ready backend service that extracts and classifies monetary amounts from medical documents using OCR and AI. Features OCR error correction, LLM-powered context classification, and comprehensive API endpoints.

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- OpenAI API key (optional, for enhanced features)

### Installation
```bash
# Clone the repository
git clone https://github.com/Charish53/amount-detection-service.git
cd amount-detection-service

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your OpenAI API key (optional)
```

### Running the Service
```bash
# Start the complete service with all APIs
npm run dev

# Or run the demo
npm run demo

# Service will be available at:
# - Web Demo: http://localhost:3000
# - Health Check: http://localhost:3000/health
# - API Status: http://localhost:3000/api/status
```

### Testing the APIs
```bash
# Run the comprehensive test script
./test-api.sh

# Or test manually with curl
curl -X POST http://localhost:3000/api/process/text \
  -H "Content-Type: application/json" \
  -d '{"content": "Medical Bill\nTotal: INR 1200 | Paid: 1000 | Due: 200"}'
```

## 📡 API Endpoints

### Complete Pipeline APIs (All Steps in One Go)
- **Process Text**: `POST /api/process/text` - Complete pipeline for text documents
- **Process Image**: `POST /api/process/image` - Complete pipeline for image documents  
- **Process Batch**: `POST /api/process/batch` - Complete pipeline for multiple documents

### Individual Step APIs (Step by Step)
- **Step 1 - OCR Text Extraction**: `POST /api/step/1/extract`
- **Step 2 - Numeric Normalization**: `POST /api/step/2/normalize`
- **Step 3 - Context Classification**: `POST /api/step/3/classify`
- **Step 4 - Final Output Formatting**: `POST /api/step/4/format`

### Service Status
- **Health Check**: `GET /health`
- **Service Status**: `GET /api/status`

## 🧪 API Testing with Postman

### Import Collection
1. Download `postman-collection.json` from the repository
2. Open Postman → Import → Upload Files
3. Select the JSON file
4. All API endpoints will be imported automatically

### Test Complete Pipeline
```bash
curl -X POST http://localhost:3000/api/process/text \
  -H "Content-Type: application/json" \
  -d '{"content": "Medical Bill\nTotal Amount: INR 1,250.00\nPaid: INR 500.00\nDue: INR 750.00"}'
```

### Test OCR Error Correction
```bash
curl -X POST http://localhost:3000/api/process/text \
  -H "Content-Type: application/json" \
  -d '{"content": "Medical Bill\nTotal Amount: INR 1,2OO\nPaid: INR 1,OOO\nDue: INR 2OO"}'
```

## 🔧 Configuration

### Environment Variables
```bash
# OpenAI Configuration (optional)
OPENAI_API_KEY=your_api_key_here
OPENAI_MODEL=gpt-3.5-turbo

# Tesseract Configuration
TESSERACT_LANG=eng
TESSERACT_PSM=6

# Application Settings
PORT=3000
MIN_CONFIDENCE_THRESHOLD=0.2
MAX_FILE_SIZE=10485760
```

### API Key Setup
1. Visit [OpenAI API Keys](https://platform.openai.com/api-keys)
2. Create a new secret key
3. Add to `.env` file: `OPENAI_API_KEY=sk-your-key-here`

## 🏗️ Architecture

### Processing Pipeline
1. **OCR Text Extraction**: Extract raw text from documents
2. **Numeric Normalization**: Fix OCR errors (O→0, l→1, S→5, etc.)
3. **Context Classification**: Classify amounts by context using AI
4. **Final Output Formatting**: Create structured JSON output

### Key Features
- **OCR Error Correction**: Automatically fixes common OCR mistakes
- **AI-Powered Classification**: Uses OpenAI to understand context
- **Multiple Document Types**: Medical bills, prescriptions, insurance claims
- **Confidence Scoring**: Quality assessment at each step
- **Robust Error Handling**: Graceful fallback mechanisms

## 📊 Expected API Response

### Successful Processing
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

## 🧪 Test Cases

### Medical Bill Example
```json
{
  "content": "Medical Bill - Dr. Smith Clinic\nPatient: John Doe\nDate: 2024-01-15\n\nServices:\n- Consultation: INR 500.00\n- Lab Tests: INR 750.00\n- Medication: INR 200.00\n\nSubtotal: INR 1,450.00\nInsurance Coverage: INR 300.00\nTotal Amount: INR 1,150.00\nPaid: INR 500.00\nDue: INR 650.00"
}
```

### Prescription Example
```json
{
  "content": "Prescription\nPatient: Jane Smith\nDoctor: Dr. Johnson\n\nMedications:\n- Medicine A: ₹800.00\n- Medicine B: ₹600.00\n- Medicine C: ₹450.00\n\nTotal Cost: ₹1,850.00\nInsurance: ₹500.00\nCopay: ₹1,350.00"
}
```

### Insurance Claim Example
```json
{
  "content": "Insurance Claim Form\nClaim Number: CLM-2024-001\nPatient: Robert Wilson\nProvider: City Hospital\n\nBilled Amount: $2,500.00\nAllowed Amount: $2,000.00\nDeductible: $200.00\nCoinsurance: $360.00\nPatient Responsibility: $560.00\nInsurance Payment: $1,440.00"
}
```

## 🔄 OCR Error Correction

The service automatically fixes common OCR errors:

| OCR Error | Corrected | Example |
|-----------|-----------|---------|
| O → 0 | Letter O to digit 0 | "1,2OO" → 1200 |
| l → 1 | Lowercase l to digit 1 | "1,2l0" → 1210 |
| S → 5 | Letter S to digit 5 | "1,2S0" → 1250 |
| G → 6 | Letter G to digit 6 | "1,2G0" → 1260 |
| B → 8 | Letter B to digit 8 | "1,2B0" → 1280 |
| g → 9 | Lowercase g to digit 9 | "1,2g0" → 1290 |

## 🎯 Context Classification

The AI classifies amounts by context:

- **total_bill**: Total amount owed or billed
- **paid**: Amount already paid
- **due**: Amount still owed/outstanding
- **discount**: Discount amount
- **tax**: Tax amount (VAT, GST, etc.)
- **subtotal**: Subtotal before taxes/discounts
- **insurance**: Insurance coverage amount
- **copay**: Copayment amount
- **deductible**: Deductible amount
- **other**: Any other monetary amount

## 🚀 Deployment

### Local Development
```bash
npm run demo
```

### Production Build
```bash
npm run build
npm start
```

### Docker Deployment
```bash
# Build Docker image
docker build -t amount-detection-service .

# Run container
docker run -p 3000:3000 amount-detection-service
```

## 🧪 Testing

### Run Tests
```bash
npm test
```

### Test Scripts
```bash
# Run demo script
./demo-script.sh

# Test step-by-step APIs
./test-step-apis.sh

# Test image processing
./test-image-processing.sh
```

## 📁 Project Structure

```
amount-detection-service/
├── src/                    # Source code
│   ├── interfaces/         # Core contracts
│   ├── models/             # Data models
│   ├── services/           # Business logic
│   ├── processors/         # Pipeline processors
│   ├── strategies/         # Classification strategies
│   └── builders/           # Pipeline builders
├── samples/                # API examples
├── test-data/              # Sample documents
├── tests/                  # Test files
├── postman-collection.json # Postman collection
└── README.md               # This file
```

## 🤖 AI Integration

### LLM Prompts Used

#### Text Enhancement
```
Please clean and correct the following OCR text, fixing common OCR errors while preserving all monetary amounts and their context. Only return the corrected text, no explanations:
```

#### Context Classification
```
You are an expert at analyzing medical and financial documents. Analyze the following text and classify each monetary amount by its context.

Context types to use:
- total_bill: Total amount owed or billed
- paid: Amount already paid
- due: Amount still owed/outstanding
- discount: Discount amount
- tax: Tax amount (VAT, GST, etc.)
- subtotal: Subtotal before taxes/discounts
- insurance: Insurance coverage amount
- copay: Copayment amount
- deductible: Deductible amount
- other: Any other monetary amount
```

#### Amount Validation
```
Validate if these monetary amounts make sense in the context of this document. Return a JSON object with "valid" (boolean) and "reason" (string) fields.
```

## 🛠️ Development

### Available Commands
```bash
npm run demo     # Start interactive demo
npm run dev      # Development mode
npm run build    # Build project
npm test         # Run all tests
npm run lint     # Check code quality
```

### Adding New Features
1. Follow SOLID principles
2. Use Chain of Responsibility pattern
3. Implement proper error handling
4. Add comprehensive tests
5. Update documentation

## 📈 Performance

- **OCR Processing**: ~2-5 seconds per image
- **LLM Enhancement**: ~1-3 seconds per document
- **Total Pipeline**: ~3-8 seconds per document
- **Confidence Scoring**: Real-time quality assessment
- **Error Handling**: Graceful fallback mechanisms

## 🔒 Security

- Environment variables for sensitive data
- Input validation and sanitization
- File size limits for uploads
- CORS configuration
- Helmet.js security headers

## 📞 Support

For issues and questions:
1. Check the documentation above
2. Review the test cases
3. Use the Postman collection for API testing
4. Check the service logs for debugging

## 📄 License

This project is licensed under the MIT License.

---

## 🎉 Ready to Use!

Your AI-powered amount detection service is ready for:
- **Production deployment**
- **API integration**
- **Medical document processing**
- **OCR error correction**
- **Context-aware classification**

Start the service and begin processing documents! 🚀