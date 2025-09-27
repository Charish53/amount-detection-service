"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.main = main;
const AmountDetectionService_1 = require("./services/AmountDetectionService");
const AmountDetectionPipelineBuilder_1 = require("./builders/AmountDetectionPipelineBuilder");
const OcrService_1 = require("./services/OcrService");
const RegexContextStrategy_1 = require("./strategies/RegexContextStrategy");
const SimpleGuardrail_1 = require("./strategies/SimpleGuardrail");
const logger_1 = require("./utils/logger");
/**
 * Main application entry point demonstrating the usage of the amount detection service.
 * This showcases the complete pipeline with dependency injection and proper architecture.
 */
async function main() {
    const logger = logger_1.Logger.getInstance('info');
    try {
        logger.info('Starting Amount Detection Service Demo');
        // Initialize dependencies (Dependency Injection)
        const ocrEngine = new OcrService_1.OcrService();
        const contextStrategy = new RegexContextStrategy_1.RegexContextStrategy();
        const guardrail = new SimpleGuardrail_1.SimpleGuardrail(0.2); // 20% minimum confidence threshold
        // Build the pipeline using the builder pattern
        const pipelineBuilder = new AmountDetectionPipelineBuilder_1.AmountDetectionPipelineBuilder(ocrEngine, contextStrategy, guardrail);
        // Create the main service
        const amountDetectionService = new AmountDetectionService_1.AmountDetectionService(pipelineBuilder);
        // Test cases demonstrating different scenarios
        const testDocuments = [
            {
                content: "Medical Bill\nTotal Amount: INR 1,250.00\nPaid: INR 500.00\nDue: INR 750.00",
                type: 'text'
            },
            {
                content: "Invoice #12345\nServices: INR 2,500\nTax: INR 450\nTotal: INR 2,950",
                type: 'text'
            },
            {
                content: "Receipt\nItem 1: Rs. 150\nItem 2: Rs. 200\nTotal: Rs. 350",
                type: 'text'
            },
            {
                content: "Prescription\nMedicine A: ₹800\nMedicine B: ₹600\nTotal Cost: ₹1,400",
                type: 'text'
            },
            {
                content: "Invalid document with no amounts",
                type: 'text'
            }
        ];
        logger.info(`Processing ${testDocuments.length} test documents...`);
        // Process documents individually
        for (let i = 0; i < testDocuments.length; i++) {
            const document = testDocuments[i];
            if (!document)
                continue;
            logger.info(`\n--- Processing Document ${i + 1} ---`);
            const content = typeof document.content === 'string'
                ? document.content.substring(0, 100)
                : 'Binary content';
            logger.info(`Content: ${content}...`);
            const result = await amountDetectionService.detectAmounts(document);
            logger.info('Result:', JSON.stringify(result, null, 2));
        }
        // Process documents in batch
        logger.info('\n--- Batch Processing ---');
        const batchResults = await amountDetectionService.detectAmountsBatch(testDocuments);
        logger.info(`Processed ${batchResults.length} documents in batch`);
        batchResults.forEach((result, index) => {
            logger.info(`Document ${index + 1} result:`, JSON.stringify(result, null, 2));
        });
        logger.info('\nAmount Detection Service Demo completed successfully!');
    }
    catch (error) {
        logger.error('Demo failed:', error);
        process.exit(1);
    }
}
// Run the demo if this file is executed directly
if (require.main === module) {
    main().catch(error => {
        console.error('Unhandled error:', error);
        process.exit(1);
    });
}
//# sourceMappingURL=app.js.map