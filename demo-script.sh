#!/bin/bash

# 🎬 Demo Script for Screen Recording
# This script guides you through the complete demo flow

echo "🎬 AI-Powered Amount Detection Service - Demo Script"
echo "=================================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

BASE_URL="http://localhost:3000"

# Function to print colored output
print_step() {
    echo -e "${BLUE}📋 Step $1: $2${NC}"
    echo "Press Enter to continue..."
    read
}

print_command() {
    echo -e "${YELLOW}💻 Command: $1${NC}"
}

print_result() {
    echo -e "${GREEN}✅ Result: $1${NC}"
}

print_error() {
    echo -e "${RED}❌ Error: $1${NC}"
}

# Check if service is running
check_service() {
    if curl -s "$BASE_URL/health" > /dev/null; then
        print_result "Service is running"
        return 0
    else
        print_error "Service is not running. Please start it with: npm run demo"
        return 1
    fi
}

echo "🚀 Starting Demo..."
echo ""

# Step 1: Service Status
print_step "1" "Check Service Status and AI Features"
print_command "curl -s $BASE_URL/api/status | jq '.'"
curl -s "$BASE_URL/api/status" | jq '.'
echo ""

# Step 2: Health Check
print_step "2" "Verify Service Health"
print_command "curl -s $BASE_URL/health | jq '.'"
curl -s "$BASE_URL/health" | jq '.'
echo ""

# Step 3: Text Processing - Medical Bill
print_step "3" "Process Medical Bill Text Document"
print_command "curl -X POST $BASE_URL/api/process/text -H 'Content-Type: application/json' -d '{\"content\": \"Medical Bill\\nPatient: John Doe\\nTotal Amount: INR 1,250.00\\nPaid: INR 500.00\\nDue: INR 750.00\"}' | jq '.'"
curl -X POST "$BASE_URL/api/process/text" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Medical Bill\nPatient: John Doe\nTotal Amount: INR 1,250.00\nPaid: INR 500.00\nDue: INR 750.00"
  }' | jq '.'
echo ""

# Step 4: Complex Medical Document
print_step "4" "Process Complex Medical Document with Multiple Amounts"
print_command "curl -X POST $BASE_URL/api/process/text -H 'Content-Type: application/json' -d '{\"content\": \"Medical Bill - Dr. Smith Clinic\\nPatient: John Doe\\nDate: 2024-01-15\\n\\nServices:\\n- Consultation: INR 500.00\\n- Lab Tests: INR 750.00\\n- Medication: INR 200.00\\n\\nSubtotal: INR 1,450.00\\nInsurance Coverage: INR 300.00\\nTotal Amount: INR 1,150.00\\nPaid: INR 500.00\\nDue: INR 650.00\"}' | jq '.'"
curl -X POST "$BASE_URL/api/process/text" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Medical Bill - Dr. Smith Clinic\nPatient: John Doe\nDate: 2024-01-15\n\nServices:\n- Consultation: INR 500.00\n- Lab Tests: INR 750.00\n- Medication: INR 200.00\n\nSubtotal: INR 1,450.00\nInsurance Coverage: INR 300.00\nTotal Amount: INR 1,150.00\nPaid: INR 500.00\nDue: INR 650.00"
  }' | jq '.'
echo ""

# Step 5: Prescription Document
print_step "5" "Process Prescription Document"
print_command "curl -X POST $BASE_URL/api/process/text -H 'Content-Type: application/json' -d '{\"content\": \"Prescription\\nPatient: Jane Smith\\nDoctor: Dr. Johnson\\n\\nMedications:\\n- Medicine A: ₹800.00\\n- Medicine B: ₹600.00\\n- Medicine C: ₹450.00\\n\\nTotal Cost: ₹1,850.00\\nInsurance: ₹500.00\\nCopay: ₹1,350.00\"}' | jq '.'"
curl -X POST "$BASE_URL/api/process/text" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Prescription\nPatient: Jane Smith\nDoctor: Dr. Johnson\n\nMedications:\n- Medicine A: ₹800.00\n- Medicine B: ₹600.00\n- Medicine C: ₹450.00\n\nTotal Cost: ₹1,850.00\nInsurance: ₹500.00\nCopay: ₹1,350.00"
  }' | jq '.'
echo ""

# Step 6: Insurance Claim
print_step "6" "Process Insurance Claim Document"
print_command "curl -X POST $BASE_URL/api/process/text -H 'Content-Type: application/json' -d '{\"content\": \"Insurance Claim Form\\nClaim Number: CLM-2024-001\\nPatient: Robert Wilson\\nProvider: City Hospital\\n\\nBilled Amount: $2,500.00\\nAllowed Amount: $2,000.00\\nDeductible: $200.00\\nCoinsurance: $360.00\\nPatient Responsibility: $560.00\\nInsurance Payment: $1,440.00\"}' | jq '.'"
curl -X POST "$BASE_URL/api/process/text" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Insurance Claim Form\nClaim Number: CLM-2024-001\nPatient: Robert Wilson\nProvider: City Hospital\n\nBilled Amount: $2,500.00\nAllowed Amount: $2,000.00\nDeductible: $200.00\nCoinsurance: $360.00\nPatient Responsibility: $560.00\nInsurance Payment: $1,440.00"
  }' | jq '.'
echo ""

# Step 7: Error Handling - Empty Content
print_step "7" "Test Error Handling - Empty Content"
print_command "curl -X POST $BASE_URL/api/process/text -H 'Content-Type: application/json' -d '{\"content\": \"\"}' | jq '.'"
curl -X POST "$BASE_URL/api/process/text" \
  -H "Content-Type: application/json" \
  -d '{
    "content": ""
  }' | jq '.'
echo ""

# Step 8: Error Handling - No Amounts
print_step "8" "Test Error Handling - Document with No Amounts"
print_command "curl -X POST $BASE_URL/api/process/text -H 'Content-Type: application/json' -d '{\"content\": \"This is a document with no monetary amounts or currency symbols.\"}' | jq '.'"
curl -X POST "$BASE_URL/api/process/text" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "This is a document with no monetary amounts or currency symbols."
  }' | jq '.'
echo ""

# Step 9: Batch Processing
print_step "9" "Test Batch Processing"
print_command "curl -X POST $BASE_URL/api/process/batch -F 'textDocuments=[\"Medical Bill\\nTotal: INR 1,000\", \"Prescription\\nCost: ₹500\"]' | jq '.'"
curl -X POST "$BASE_URL/api/process/batch" \
  -F 'textDocuments=["Medical Bill\nTotal: INR 1,000", "Prescription\nCost: ₹500"]' | jq '.'
echo ""

# Step 10: Web Interface Demo
print_step "10" "Show Web Interface"
echo "🌐 Opening web interface at: $BASE_URL"
echo "📱 You can now demonstrate:"
echo "   - Interactive text processing"
echo "   - Image upload and OCR processing"
echo "   - Real-time results display"
echo "   - Service status monitoring"
echo ""

# Step 11: Image Processing (if available)
if [ -f "test-data/sample-medical-bill.jpg" ]; then
    print_step "11" "Test Image Processing with OCR"
    print_command "curl -X POST $BASE_URL/api/process/image -F 'image=@test-data/sample-medical-bill.jpg' | jq '.'"
    curl -X POST "$BASE_URL/api/process/image" \
      -F "image=@test-data/sample-medical-bill.jpg" | jq '.'
    echo ""
else
    echo "📷 Image processing test skipped (no sample image available)"
    echo "   To test image processing, add a sample medical bill image to test-data/"
fi

# Final Summary
echo "🎉 Demo Complete!"
echo "================"
echo ""
echo "✅ Demonstrated Features:"
echo "   - Service status and health checks"
echo "   - Text document processing"
echo "   - Multiple document types (bills, prescriptions, claims)"
echo "   - Error handling and validation"
echo "   - Batch processing"
echo "   - Web interface"
echo "   - AI-powered amount detection"
echo ""
echo "🤖 AI Features Highlighted:"
echo "   - Tesseract OCR for image processing"
echo "   - OpenAI LLM for text enhancement"
echo "   - Context-aware amount classification"
echo "   - Confidence scoring"
echo "   - Graceful error handling"
echo ""
echo "📊 Key Metrics:"
echo "   - Processing accuracy"
echo "   - Response times"
echo "   - Error handling"
echo "   - Service reliability"
echo ""
echo "🚀 Ready for submission!"
