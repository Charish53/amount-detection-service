import express from 'express';
import multer from 'multer';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';

import { AmountDetectionService } from './services/AmountDetectionService';
import { AmountDetectionPipelineBuilder } from './builders/AmountDetectionPipelineBuilder';
import { OcrService } from './services/OcrService';
import { LlmService } from './services/LlmService';
import { RegexContextStrategy } from './strategies/RegexContextStrategy';
import { SimpleGuardrail } from './strategies/SimpleGuardrail';
import { IDocument } from './interfaces/IDocument';
import { OcrTextExtractionProcessor } from './processors/OcrTextExtractionProcessor';
import { NumericNormalizerProcessor } from './processors/NumericNormalizerProcessor';
import { ContextClassifierProcessor } from './processors/ContextClassifierProcessor';
import { FinalOutputFormatter } from './processors/FinalOutputFormatter';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env['PORT'] || 3000;

// Middleware
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            scriptSrc: ["'self'", "'unsafe-inline'"],
            scriptSrcAttr: ["'unsafe-inline'"],
            imgSrc: ["'self'", "data:", "https:"],
            connectSrc: ["'self'"],
            fontSrc: ["'self'"],
            objectSrc: ["'none'"],
            mediaSrc: ["'self'"],
            frameSrc: ["'none'"],
        },
    },
}));
app.use(cors({
    origin: process.env['CORS_ORIGIN'] || 'http://localhost:3000',
    credentials: true
}));
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
    storage,
    limits: {
        fileSize: parseInt(process.env['MAX_FILE_SIZE'] || '10485760'), // 10MB default
    },
    fileFilter: (_req, file, cb) => {
        const allowedTypes = (process.env['ALLOWED_FILE_TYPES'] || 'image/jpeg,image/png,image/gif,image/bmp,image/tiff,text/plain').split(',');
        console.log('File upload attempt:', file.originalname, 'MIME type:', file.mimetype);
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            console.log('File type not allowed:', file.mimetype, 'Allowed types:', allowedTypes);
            cb(new Error('Invalid file type: ' + file.mimetype) as any, false);
        }
    }
});

// Initialize services
let amountDetectionService: AmountDetectionService;
let llmService: LlmService;

async function initializeServices() {
    try {
        // Initialize OpenAI service
        const openaiApiKey = process.env['OPENAI_API_KEY'];
        if (openaiApiKey) {
            llmService = new LlmService(openaiApiKey, process.env['OPENAI_MODEL'] || 'gpt-3.5-turbo');
            console.log('✅ OpenAI service initialized');
        } else {
            console.warn('Warning: OPENAI_API_KEY not found. LLM features will be disabled.');
            llmService = null as any;
        }

        // Initialize OCR service with receipt-optimized settings
        const ocrService = new OcrService(
            process.env['TESSERACT_LANG'] || 'eng',
            parseInt(process.env['TESSERACT_PSM'] || '8') // PSM 8 is better for receipts
        );

        // Initialize context strategy and guardrail
        // Use regex strategy to avoid API quota issues
        let contextStrategy = new RegexContextStrategy();
        console.log('✅ Using regex-based context classification (API-independent)');
        
        const guardrail = new SimpleGuardrail(
            parseFloat(process.env['MIN_CONFIDENCE_THRESHOLD'] || '0.2')
        );

        // Build pipeline with enhanced OCR processor if LLM is available
        const pipelineBuilder = new AmountDetectionPipelineBuilder(
            ocrService,
            contextStrategy,
            guardrail
        );

        // Create service
        amountDetectionService = new AmountDetectionService(pipelineBuilder);
        console.log('✅ Amount detection service initialized');

    } catch (error) {
        console.error('❌ Failed to initialize services:', error);
        process.exit(1);
    }
}

// Routes

// Health check endpoint
app.get('/health', (_req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        services: {
            ocr: 'available',
            llm: llmService ? 'available' : 'disabled',
            amountDetection: 'available'
        }
    });
});

// Process text document - Complete Pipeline (All Steps in One Go)
app.post('/api/process/text', async (req, res) => {
    try {
        const { content } = req.body;
        
        if (!content || typeof content !== 'string') {
            return res.status(400).json({
                error: 'Invalid request. Content must be a non-empty string.'
            });
        }

        const document: IDocument = {
            content,
                type: 'text'
        };

        const result = await amountDetectionService.detectAmounts(document);
        
        return res.json({
            success: true,
            result,
            processedAt: new Date().toISOString()
        });

    } catch (error) {
        console.error('Text processing error:', error);
        return res.status(500).json({
            error: 'Failed to process text document',
            message: error instanceof Error ? error.message : 'Unknown error'
        });
    }
});

// Process image document - Complete Pipeline (All Steps in One Go)
app.post('/api/process/image', upload.single('image'), async (req, res) => {
    try {
        console.log('Image processing request received');
        console.log('Request file:', req.file ? 'Present' : 'Missing');
        
        if (!req.file) {
            console.log('No file provided in request');
            return res.status(400).json({
                error: 'No image file provided'
            });
        }

        console.log('Processing image:', req.file.originalname, 'Size:', req.file.size, 'Type:', req.file.mimetype);

        const document: IDocument = {
            content: req.file.buffer,
            type: 'image'
        };

        console.log('Starting OCR processing...');
        const result = await amountDetectionService.detectAmounts(document);
        console.log('OCR processing completed, result:', result.status);
        
        return res.json({
            success: true,
            result,
            processedAt: new Date().toISOString(),
            fileInfo: {
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            }
        });

    } catch (error) {
        console.error('Image processing error:', error);
        return res.status(500).json({
            error: 'Failed to process image document',
            message: error instanceof Error ? error.message : 'Unknown error'
        });
    }
});

// Process batch documents - Complete Pipeline (All Steps in One Go)
app.post('/api/process/batch', upload.array('documents', 10), async (req, res) => {
    try {
        const files = req.files as Express.Multer.File[];
        const textDocuments = req.body.textDocuments ? JSON.parse(req.body.textDocuments) : [];

        if (!files && !textDocuments.length) {
            return res.status(400).json({
                error: 'No documents provided'
            });
        }

        const documents: IDocument[] = [];

        // Add image documents
        if (files) {
            files.forEach(file => {
                documents.push({
                    content: file.buffer,
                    type: 'image'
                });
            });
        }

        // Add text documents
        textDocuments.forEach((text: string) => {
            documents.push({
                content: text,
                type: 'text'
            });
        });

        const results = await amountDetectionService.detectAmountsBatch(documents);
        
        return res.json({
            success: true,
            results,
            processedAt: new Date().toISOString(),
            totalDocuments: documents.length
        });

    } catch (error) {
        console.error('Batch processing error:', error);
        return res.status(500).json({
            error: 'Failed to process batch documents',
            message: error instanceof Error ? error.message : 'Unknown error'
        });
    }
});

// Get service status
app.get('/api/status', (_req, res) => {
    res.json({
        services: {
            ocr: {
                available: true,
                type: 'tesseract',
                language: process.env['TESSERACT_LANG'] || 'eng'
            },
            llm: {
                available: !!llmService,
                type: llmService ? 'openai' : 'disabled',
                model: process.env['OPENAI_MODEL'] || 'gpt-3.5-turbo'
            },
            amountDetection: {
                available: true,
                confidenceThreshold: process.env['MIN_CONFIDENCE_THRESHOLD'] || '0.2'
            }
        },
        environment: process.env['NODE_ENV'] || 'development'
    });
});

// ===== HELPER FUNCTION FOR WORKFLOW =====

/**
 * Helper function to run the pipeline up to a specific step
 * @param content The input content (same for all steps)
 * @param type The content type ('text' or 'image')
 * @param targetStep The step to run up to (1-4)
 * @returns The result of the target step
 */
async function runPipelineUpToStep(content: string, type: string, targetStep: number): Promise<any> {
    const documentType = (type === 'image') ? 'image' : 'text';
    const document: IDocument = {
        content,
        type: documentType
    };

    // Step 1: OCR Text Extraction
    // Use basic OCR processor with enhanced settings
    const ocrProcessor = new OcrTextExtractionProcessor(
        new OcrService(
            process.env['TESSERACT_LANG'] || 'eng',
            parseInt(process.env['TESSERACT_PSM'] || '8') // PSM 8 is better for receipts
        )
    );
    console.log('Using basic OCR processor (API-independent)');
    
    const step1Result = await ocrProcessor.process(document);
    if (targetStep === 1) return step1Result;

    // Check if step1 returned a guardrail result
    if ('status' in step1Result && step1Result.status !== 'ok') {
        return step1Result;
    }

    // Step 2: Numeric Normalization
    const normalizerProcessor = new NumericNormalizerProcessor();
    const step2Result = await normalizerProcessor.process(step1Result as any);
    if (targetStep === 2) return step2Result;

    // Check if step2 returned a guardrail result
    if ('status' in step2Result && step2Result.status !== 'ok') {
        return step2Result;
    }

    // Step 3: Context Classification
    // Use regex strategy to avoid API quota issues
    const contextStrategy = new RegexContextStrategy();
    console.log('Using regex-based context classification (API-independent)');

    const classifierProcessor = new ContextClassifierProcessor(contextStrategy);
    const step3Result = await classifierProcessor.process(step2Result as any);
    if (targetStep === 3) return step3Result;

    // Check if step3 returned a guardrail result
    if ('status' in step3Result && step3Result.status !== 'ok') {
        return step3Result;
    }

    // Step 4: Final Output Formatting
    const formatterProcessor = new FinalOutputFormatter();
    const step4Result = await formatterProcessor.process(step3Result as any);
    return step4Result;
}

// ===== INDIVIDUAL STEP APIs =====

// Step 1: OCR Text Extraction API
app.post('/api/step/1/extract', async (req, res) => {
    try {
        const { content, type } = req.body;
        
        if (!content) {
            return res.status(400).json({
                error: 'Content is required'
            });
        }

        const result = await runPipelineUpToStep(content, type || 'text', 1);
        
        return res.json({
            step: 1,
            stepName: 'OCR Text Extraction',
            success: true,
            result,
            processedAt: new Date().toISOString()
        });

    } catch (error) {
        console.error('Step 1 processing error:', error);
        return res.status(500).json({
            step: 1,
            stepName: 'OCR Text Extraction',
            error: 'Failed to process Step 1',
            message: error instanceof Error ? error.message : 'Unknown error'
        });
    }
});

// Step 2: Numeric Normalization API
app.post('/api/step/2/normalize', async (req, res) => {
    try {
        const { content, type, rawText, rawTokens, currencyHint, confidence } = req.body;
        
        // Support both new workflow (content input) and legacy input (rawText/rawTokens)
        if (content) {
            // New workflow: run pipeline up to step 2
            const result = await runPipelineUpToStep(content, type || 'text', 2);
            
            return res.json({
                step: 2,
                stepName: 'Numeric Normalization',
                success: true,
                result,
                processedAt: new Date().toISOString()
            });
        } else if (rawText && rawTokens) {
            // Legacy workflow: use provided intermediate data
            const rawExtractionResult = {
                rawText,
                rawTokens,
                currencyHint: currencyHint || '',
                confidence: confidence || 0.8,
                status: 'ok' as const
            };

            const normalizerProcessor = new NumericNormalizerProcessor();
            const result = await normalizerProcessor.process(rawExtractionResult);
            
            return res.json({
                step: 2,
                stepName: 'Numeric Normalization',
                success: true,
                result,
                processedAt: new Date().toISOString()
            });
        } else {
            return res.status(400).json({
                error: 'Either "content" (for full workflow) or "rawText and rawTokens" (for step-only) are required'
            });
        }

    } catch (error) {
        console.error('Step 2 processing error:', error);
        return res.status(500).json({
            step: 2,
            stepName: 'Numeric Normalization',
            error: 'Failed to process Step 2',
            message: error instanceof Error ? error.message : 'Unknown error'
        });
    }
});

// Step 3: Context Classification API
app.post('/api/step/3/classify', async (req, res) => {
    try {
        const { content, type, normalizedAmounts, normalizationConfidence, rawText, rawTokens, currencyHint } = req.body;
        
        // Support both new workflow (content input) and legacy input (normalized data)
        if (content) {
            // New workflow: run pipeline up to step 3
            const result = await runPipelineUpToStep(content, type || 'text', 3);
            
            return res.json({
                step: 3,
                stepName: 'Context Classification',
                success: true,
                result,
                processedAt: new Date().toISOString()
            });
        } else if (normalizedAmounts && rawText) {
            // Legacy workflow: use provided intermediate data
            const normalizationResult = {
                normalizedAmounts,
                normalizationConfidence: normalizationConfidence || 0.8,
                rawText,
                rawTokens: rawTokens || [],
                currencyHint: currencyHint || '',
                status: 'ok' as const
            };

            // Create context strategy
            // Use regex strategy to avoid API quota issues
            const contextStrategy = new RegexContextStrategy();
            console.log('Using regex-based context classification (API-independent)');

            const classifierProcessor = new ContextClassifierProcessor(contextStrategy);
            const result = await classifierProcessor.process(normalizationResult);
            
            return res.json({
                step: 3,
                stepName: 'Context Classification',
                success: true,
                result,
                processedAt: new Date().toISOString()
            });
        } else {
            return res.status(400).json({
                error: 'Either "content" (for full workflow) or "normalizedAmounts and rawText" (for step-only) are required'
            });
        }

    } catch (error) {
        console.error('Step 3 processing error:', error);
        return res.status(500).json({
            step: 3,
            stepName: 'Context Classification',
            error: 'Failed to process Step 3',
            message: error instanceof Error ? error.message : 'Unknown error'
        });
    }
});

// Step 4: Final Output Formatting API
app.post('/api/step/4/format', async (req, res) => {
    try {
        const { content, type, amounts, confidence, rawText, rawTokens, currencyHint } = req.body;
        
        // Support both new workflow (content input) and legacy input (classified data)
        if (content) {
            // New workflow: run pipeline up to step 4
            const result = await runPipelineUpToStep(content, type || 'text', 4);
            
            return res.json({
                step: 4,
                stepName: 'Final Output Formatting',
                success: true,
                result,
                processedAt: new Date().toISOString()
            });
        } else if (amounts && rawText) {
            // Legacy workflow: use provided intermediate data
            const classificationResult = {
                amounts,
                confidence: confidence || 0.8,
                rawText,
                rawTokens: rawTokens || [],
                currencyHint: currencyHint || '',
                status: 'ok' as const
            };

            const formatterProcessor = new FinalOutputFormatter();
            const result = await formatterProcessor.process(classificationResult);
            
            return res.json({
                step: 4,
                stepName: 'Final Output Formatting',
                success: true,
                result,
                processedAt: new Date().toISOString()
            });
        } else {
            return res.status(400).json({
                error: 'Either "content" (for full workflow) or "amounts and rawText" (for step-only) are required'
            });
        }

    } catch (error) {
        console.error('Step 4 processing error:', error);
        return res.status(500).json({
            step: 4,
            stepName: 'Final Output Formatting',
            error: 'Failed to process Step 4',
            message: error instanceof Error ? error.message : 'Unknown error'
        });
    }
});

// Serve demo page
app.get('/', (_req, res) => {
    res.send(`
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AI-Powered Amount Detection Demo</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 40px; background-color: #f5f5f5; }
        .container { max-width: 800px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        h1 { color: #333; text-align: center; }
        .section { margin: 30px 0; padding: 20px; border: 1px solid #ddd; border-radius: 5px; }
        textarea { width: 100%; height: 100px; margin: 10px 0; padding: 10px; border: 1px solid #ccc; border-radius: 4px; }
        input[type="file"] { margin: 10px 0; }
        button { background: #007bff; color: white; padding: 10px 20px; border: none; border-radius: 4px; cursor: pointer; margin: 5px; }
        button:hover { background: #0056b3; }
        .result { background: #f8f9fa; padding: 15px; border-radius: 4px; margin: 10px 0; white-space: pre-wrap; }
        .error { background: #f8d7da; color: #721c24; }
        .success { background: #d4edda; color: #155724; }
    </style>
</head>
<body>
    <div class="container">
        <h1>🤖 AI-Powered Amount Detection Demo</h1>
        <p>This demo showcases the integration of Tesseract OCR and OpenAI LLM for extracting and classifying monetary amounts from medical documents.</p>
        
        <div class="section">
            <h3>📝 Process Text Document (Complete Pipeline)</h3>
            <textarea id="textInput" placeholder="Enter medical document text here...">Medical Bill
Patient: John Doe
Total Amount: INR 1,250.00
Paid: INR 500.00
Due: INR 750.00
Insurance: INR 200.00</textarea>
            <button onclick="processText()">Process Text (All Steps)</button>
            <div id="textResult" class="result" style="display: none;"></div>
        </div>

        <div class="section">
            <h3>🖼️ Process Image Document (Complete Pipeline)</h3>
            <input type="file" id="imageInput" accept="image/*">
            <button onclick="processImage()">Process Image (All Steps)</button>
            <div id="imageResult" class="result" style="display: none;"></div>
        </div>

        <div class="section">
            <h3>📊 Service Status</h3>
            <button onclick="checkStatus()">Check Status</button>
            <div id="statusResult" class="result" style="display: none;"></div>
        </div>
    </div>

    <script>
        async function processText() {
            const text = document.getElementById('textInput').value;
            const resultDiv = document.getElementById('textResult');
            
            try {
                const response = await fetch('/api/process/text', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ content: text })
                });
                
                const data = await response.json();
                resultDiv.style.display = 'block';
                resultDiv.className = 'result success';
                resultDiv.textContent = JSON.stringify(data, null, 2);
            } catch (error) {
                resultDiv.style.display = 'block';
                resultDiv.className = 'result error';
                resultDiv.textContent = 'Error: ' + error.message;
            }
        }

        async function processImage() {
            const fileInput = document.getElementById('imageInput');
            const resultDiv = document.getElementById('imageResult');
            
            if (!fileInput.files[0]) {
                alert('Please select an image file');
                return;
            }

            const formData = new FormData();
            formData.append('image', fileInput.files[0]);

            try {
                const response = await fetch('/api/process/image', {
                    method: 'POST',
                    body: formData
                });
                
                const data = await response.json();
                resultDiv.style.display = 'block';
                resultDiv.className = 'result success';
                resultDiv.textContent = JSON.stringify(data, null, 2);
            } catch (error) {
                resultDiv.style.display = 'block';
                resultDiv.className = 'result error';
                resultDiv.textContent = 'Error: ' + error.message;
            }
        }

        async function checkStatus() {
            const resultDiv = document.getElementById('statusResult');
            
            try {
                const response = await fetch('/api/status');
                const data = await response.json();
                resultDiv.style.display = 'block';
                resultDiv.className = 'result success';
                resultDiv.textContent = JSON.stringify(data, null, 2);
            } catch (error) {
                resultDiv.style.display = 'block';
                resultDiv.className = 'result error';
                resultDiv.textContent = 'Error: ' + error.message;
            }
        }
    </script>
</body>
</html>
    `);
});

// Error handling middleware
app.use((error: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
        console.error('Unhandled error:', error);
    res.status(500).json({
        error: 'Internal server error',
        message: process.env['NODE_ENV'] === 'development' ? error.message : 'Something went wrong'
    });
});

// 404 handler
app.use((_req, res) => {
    res.status(404).json({
        error: 'Not found',
        message: 'The requested endpoint does not exist'
    });
});

// Start server
async function startServer() {
    await initializeServices();
    
    app.listen(PORT, () => {
        console.log(`🚀 AI-Powered Amount Detection Service running on port ${PORT}`);
        console.log(`📱 Demo available at: http://localhost:${PORT}`);
        console.log(`🔍 Health check: http://localhost:${PORT}/health`);
        console.log(`📊 API status: http://localhost:${PORT}/api/status`);
        console.log(`\n📋 Available APIs:`);
        console.log(`   Complete Pipeline:`);
        console.log(`   - POST /api/process/text (All steps in one go)`);
        console.log(`   - POST /api/process/image (All steps in one go)`);
        console.log(`   - POST /api/process/batch (All steps in one go)`);
        console.log(`   Individual Steps:`);
        console.log(`   - POST /api/step/1/extract (Step 1: OCR Text Extraction)`);
        console.log(`   - POST /api/step/2/normalize (Step 2: Numeric Normalization)`);
        console.log(`   - POST /api/step/3/classify (Step 3: Context Classification)`);
        console.log(`   - POST /api/step/4/format (Step 4: Final Output Formatting)`);
    });
}

// Graceful shutdown
process.on('SIGINT', async () => {
    console.log('\n🛑 Shutting down gracefully...');
    process.exit(0);
});

process.on('SIGTERM', async () => {
    console.log('\n🛑 Shutting down gracefully...');
    process.exit(0);
});

startServer().catch(error => {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
});