# 📮 Postman Collection Setup Guide

## 🚀 Quick Setup

### **Step 1: Import Collection**
1. Open Postman
2. Click **Import** button
3. Select `postman-collection.json` file
4. Click **Import**

### **Step 2: Import Environment**
1. Click **Import** button again
2. Select `postman-environment.json` file
3. Click **Import**

### **Step 3: Select Environment**
1. Click the environment dropdown (top-right)
2. Select **"Amount Detection Service Environment"**

---

## 📋 Collection Structure

### **🔍 Service Status & Health**
- **Health Check**: `GET /health`
- **Service Status**: `GET /api/status`

### **🔄 Complete Pipeline APIs**
- **Process Text Document**: `POST /api/process/text`
- **Process Image Document**: `POST /api/process/image`
- **Process Batch Documents**: `POST /api/process/batch`

### **⚙️ Step-by-Step Pipeline APIs**
- **Step 1: OCR Text Extraction**: `POST /api/step/1/extract`
- **Step 2: Numeric Normalization**: `POST /api/step/2/normalize`
- **Step 3: Context Classification**: `POST /api/step/3/classify`
- **Step 4: Final Output Formatting**: `POST /api/step/4/format`

### **🧪 Test Cases & Examples**
- Medical Bill Example
- Prescription Example
- Insurance Claim Example
- OCR Error Test Case
- Error Handling Examples

---

## 🎯 How to Use

### **1. Start the Service**
```bash
cd /home/charish/Plum/amount-detection-service
npm run demo
```

### **2. Test Service Status**
1. Select **"Health Check"** request
2. Click **Send**
3. Verify response shows `"status": "healthy"`

### **3. Test Complete Pipeline**
1. Select **"Process Text Document"** request
2. Modify the JSON body if needed
3. Click **Send**
4. View the complete result

### **4. Test Step-by-Step Pipeline**
1. **Step 1**: Run "OCR Text Extraction"
2. **Step 2**: Copy `rawTokens` from Step 1 response to Step 2 request body
3. **Step 3**: Copy `normalizedAmounts` from Step 2 response to Step 3 request body
4. **Step 4**: Copy `amounts` from Step 3 response to Step 4 request body

---

## 🔧 Environment Variables

### **Local Development**
- `baseUrl`: `http://localhost:3000`
- `ngrokUrl`: `https://your-ngrok-url.ngrok.io` (disabled)

### **Public Demo (ngrok)**
- `baseUrl`: `http://localhost:3000` (disabled)
- `ngrokUrl`: `https://your-ngrok-url.ngrok.io` (enabled)

### **Switch Environments**
1. Click environment dropdown
2. Toggle the enabled/disabled state of variables
3. Or create separate environments for local/ngrok

---

## 📊 Sample Requests

### **Complete Pipeline Test**
```json
{
  "content": "Medical Bill\nTotal Amount: INR 1,250.00\nPaid: INR 500.00\nDue: INR 750.00"
}
```

### **Step-by-Step Test**
**Step 1 Input:**
```json
{
  "content": "Medical Bill\nTotal Amount: INR 1,2OO\nPaid: INR 1,OOO\nDue: INR 2OO",
  "type": "text"
}
```

**Step 2 Input (using Step 1 output):**
```json
{
  "rawText": "Medical Bill\nTotal Amount: INR 1,2OO\nPaid: INR 1,OOO\nDue: INR 2OO",
  "rawTokens": ["1,2OO", "1,OOO", "2OO"],
  "currencyHint": "INR",
  "confidence": 0.85
}
```

---

## 🧪 Test Scenarios

### **1. OCR Error Correction**
- **Input**: `"1,2OO"` (with letter O)
- **Expected**: `1200` (corrected to digit 0)
- **Test**: Use "OCR Error Test Case" request

### **2. Different Document Types**
- **Medical Bill**: Multiple amounts with context
- **Prescription**: Medication costs
- **Insurance Claim**: Complex billing breakdown

### **3. Error Handling**
- **Empty Content**: Should return error
- **No Amounts**: Should return appropriate status
- **Invalid Input**: Should handle gracefully

---

## 🎬 Demo Workflow

### **Quick Demo (5 minutes)**
1. **Health Check** → Verify service is running
2. **Process Text Document** → Show complete pipeline
3. **Step 1** → Show raw extraction
4. **Step 2** → Show OCR error correction
5. **Step 3** → Show context classification
6. **Step 4** → Show final formatting

### **Detailed Demo (10 minutes)**
1. **Service Status** → Show configuration
2. **Medical Bill Example** → Complete pipeline
3. **Step-by-Step Pipeline** → Individual steps
4. **OCR Error Test Case** → Error correction demo
5. **Error Handling** → Show error responses
6. **Different Document Types** → Various examples

---

## 🔍 Response Validation

The collection includes automatic tests:
- ✅ Status code is 200
- ✅ Response has success field
- ✅ Response time is less than 5000ms

### **Manual Validation**
- Check `success` field is `true`
- Verify `result` contains expected data
- Confirm confidence scores are reasonable
- Validate amount values are correct

---

## 🚨 Troubleshooting

### **Service Not Running**
- Error: `ECONNREFUSED`
- Solution: Start service with `npm run demo`

### **Invalid JSON**
- Error: `400 Bad Request`
- Solution: Check JSON syntax in request body

### **Missing Fields**
- Error: `rawText and rawTokens are required`
- Solution: Ensure all required fields are provided

### **OCR Processing Failed**
- Error: `Failed to process image document`
- Solution: Check image file format and size

---

## 📱 Mobile Testing

### **Postman Mobile App**
1. Install Postman mobile app
2. Import collection via QR code
3. Test APIs on mobile device
4. Share results with team

### **QR Code Generation**
1. In Postman desktop, click **Share**
2. Generate QR code for collection
3. Scan with mobile app
4. Start testing on mobile

---

## 🔄 Automation

### **Collection Runner**
1. Click **Runner** button
2. Select collection
3. Choose environment
4. Set iterations and delay
5. Click **Start Test**

### **Newman CLI**
```bash
# Install Newman
npm install -g newman

# Run collection
newman run postman-collection.json -e postman-environment.json

# Run with HTML report
newman run postman-collection.json -e postman-environment.json -r html
```

---

## 📊 Performance Testing

### **Load Testing**
1. Use Collection Runner
2. Set multiple iterations
3. Monitor response times
4. Check for errors

### **Stress Testing**
1. Increase iteration count
2. Reduce delay between requests
3. Monitor service performance
4. Check memory usage

---

## 🎯 Best Practices

### **Request Organization**
- Group related requests
- Use descriptive names
- Add clear descriptions
- Include example responses

### **Environment Management**
- Use variables for URLs
- Separate environments for different stages
- Document environment setup
- Version control environment files

### **Testing Strategy**
- Test happy path first
- Include error scenarios
- Validate response schemas
- Monitor performance metrics

---

## 🚀 Next Steps

1. **Import Collection**: Load the Postman collection
2. **Set Up Environment**: Configure local/ngrok URLs
3. **Test Service**: Verify all endpoints work
4. **Run Demo**: Execute step-by-step pipeline
5. **Share Results**: Export and share test results

Your Postman collection is ready for comprehensive API testing! 🎉
