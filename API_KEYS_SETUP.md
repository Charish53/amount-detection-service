# 🔑 API Keys Setup Guide

## Required API Keys

### 1. OpenAI API Key (Required for LLM features)

**Where to get it:**
1. Go to [OpenAI Platform](https://platform.openai.com/)
2. Sign up or log in to your account
3. Navigate to [API Keys](https://platform.openai.com/api-keys)
4. Click "Create new secret key"
5. Give it a name (e.g., "Amount Detection Service")
6. Copy the key (starts with `sk-`)

**Cost:** 
- GPT-3.5-turbo: ~$0.001 per 1K tokens
- For demo purposes, you'll likely use <$1

**Free Credits:**
- New accounts get $5 free credits
- Enough for extensive testing and demo

### 2. Tesseract OCR (No API key needed!)

**Good news:** Tesseract.js runs locally - no API key required!
- Uses local OCR processing
- No external API calls
- No additional costs

## 🚀 Quick Setup Steps

### Step 1: Get OpenAI API Key
```bash
# 1. Visit: https://platform.openai.com/api-keys
# 2. Create new secret key
# 3. Copy the key (sk-...)
```

### Step 2: Configure Environment
```bash
cd /home/charish/Plum/amount-detection-service

# Copy environment template
cp .env.example .env

# Edit the .env file
nano .env
```

### Step 3: Update .env file
```bash
# Replace this line:
OPENAI_API_KEY=your_openai_api_key_here

# With your actual key:
OPENAI_API_KEY=sk-your-actual-key-here
```

### Step 4: Test the Setup
```bash
# Run the demo
npm run demo

# Check if everything works
curl http://localhost:3000/api/status
```

## 📋 Complete .env Configuration

```bash
# OpenAI API Configuration
OPENAI_API_KEY=sk-your-actual-key-here
OPENAI_MODEL=gpt-3.5-turbo

# Tesseract OCR Configuration (No API key needed!)
TESSERACT_LANG=eng
TESSERACT_PSM=6

# Application Configuration
PORT=3000
NODE_ENV=development
LOG_LEVEL=info

# Amount Detection Configuration
MIN_CONFIDENCE_THRESHOLD=0.2
OCR_SERVICE_TIMEOUT=30000
MAX_RETRIES=3

# File Upload Configuration
MAX_FILE_SIZE=10485760
ALLOWED_FILE_TYPES=image/jpeg,image/png,image/gif,image/bmp,image/tiff,text/plain

# CORS Configuration
CORS_ORIGIN=http://localhost:3000
```

## 🔧 Alternative: Run Without OpenAI (Basic Mode)

If you don't want to use OpenAI API:

```bash
# Comment out or remove the OpenAI API key
# OPENAI_API_KEY=your_openai_api_key_here

# The service will still work with:
# ✅ Tesseract OCR for image processing
# ✅ Text processing
# ✅ Amount detection
# ❌ LLM text enhancement (disabled)
# ❌ AI context classification (disabled)
```

## 💰 Cost Breakdown

### OpenAI API Costs (Optional)
- **GPT-3.5-turbo**: $0.001 per 1K tokens
- **Typical medical document**: ~200-500 tokens
- **Cost per document**: ~$0.0002-0.0005
- **Demo with 100 documents**: ~$0.02-0.05

### Tesseract OCR Costs
- **Free**: Runs locally on your machine
- **No API calls**: No external dependencies
- **No limits**: Process unlimited documents

## 🎯 Demo Preparation Checklist

### Before Recording:
- [ ] OpenAI API key configured
- [ ] Service running (`npm run demo`)
- [ ] Test endpoints working
- [ ] Sample documents ready
- [ ] ngrok tunnel set up (for public access)

### Sample Test Data:
```bash
# Create test documents
mkdir -p test-data
echo "Medical Bill
Patient: John Doe
Total Amount: INR 1,250.00
Paid: INR 500.00
Due: INR 750.00" > test-data/sample-bill.txt
```

## 🌐 Public Demo Setup (ngrok)

### Install ngrok:
```bash
# Download ngrok
wget https://bin.equinox.io/c/bNyj1mQVY4c/ngrok-v3-stable-linux-amd64.tgz
tar xvzf ngrok-v3-stable-linux-amd64.tgz
sudo mv ngrok /usr/local/bin

# Sign up at https://ngrok.com/ (free)
# Get your auth token from dashboard
ngrok config add-authtoken YOUR_AUTH_TOKEN
```

### Start Public Demo:
```bash
# Terminal 1: Start your service
npm run demo

# Terminal 2: Start ngrok tunnel
ngrok http 3000
```

### Your Public URLs:
- **Web Demo**: `https://abc123.ngrok.io`
- **API Base**: `https://abc123.ngrok.io/api`

## 🧪 Testing Commands

### Test Text Processing:
```bash
curl -X POST http://localhost:3000/api/process/text \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Medical Bill\nPatient: John Doe\nTotal Amount: INR 1,250.00\nPaid: INR 500.00\nDue: INR 750.00"
  }'
```

### Test Service Status:
```bash
curl http://localhost:3000/api/status
```

### Test Health Check:
```bash
curl http://localhost:3000/health
```

## 🎬 Screen Recording Script

### Demo Flow:
1. **Show service status** (`/api/status`)
2. **Test text processing** (`/api/process/text`)
3. **Test image processing** (`/api/process/image`)
4. **Show error handling** (invalid input)
5. **Show batch processing** (`/api/process/batch`)

### Recording Tips:
- Show terminal commands clearly
- Demonstrate both success and error cases
- Highlight AI features (OCR + LLM)
- Show JSON responses formatted nicely

## 🚨 Troubleshooting

### Common Issues:

**1. OpenAI API Key Invalid:**
```bash
# Check your key format
echo $OPENAI_API_KEY
# Should start with 'sk-'
```

**2. Service Won't Start:**
```bash
# Check if port 3000 is free
lsof -i :3000
# Kill process if needed
kill -9 <PID>
```

**3. OCR Not Working:**
```bash
# Tesseract runs locally, no network issues
# Check if dependencies installed
npm list tesseract.js
```

**4. ngrok Connection Issues:**
```bash
# Check ngrok status
ngrok status
# Restart ngrok
pkill ngrok && ngrok http 3000
```

## 📞 Support

- **OpenAI Issues**: [OpenAI Help Center](https://help.openai.com/)
- **Tesseract Issues**: [Tesseract.js GitHub](https://github.com/naptha/tesseract.js)
- **ngrok Issues**: [ngrok Documentation](https://ngrok.com/docs)

---

**Ready to demo! 🚀**
