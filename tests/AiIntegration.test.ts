import { AmountDetectionService } from '../src/services/AmountDetectionService';
import { AmountDetectionPipelineBuilder } from '../src/builders/AmountDetectionPipelineBuilder';
import { OcrService } from '../src/services/OcrService';
import { LlmService } from '../src/services/LlmService';
import { RegexContextStrategy } from '../src/strategies/RegexContextStrategy';
import { SimpleGuardrail } from '../src/strategies/SimpleGuardrail';
import { IDocument } from '../src/interfaces/IDocument';

describe('AI Integration Tests', () => {
    let service: AmountDetectionService;
    let ocrService: OcrService;
    let llmService: LlmService | null;

    beforeAll(async () => {
        // Initialize OCR service
        ocrService = new OcrService('eng', 6);

        // Initialize LLM service if API key is available
        const openaiApiKey = process.env['OPENAI_API_KEY'];
        if (openaiApiKey) {
            llmService = new LlmService(openaiApiKey, 'gpt-3.5-turbo');
        } else {
            console.warn('OPENAI_API_KEY not found. LLM features will be disabled for tests.');
        }

        // Initialize context strategy and guardrail
        const contextStrategy = new RegexContextStrategy();
        const guardrail = new SimpleGuardrail(0.2);

        // Build pipeline
        const pipelineBuilder = new AmountDetectionPipelineBuilder(
            ocrService,
            contextStrategy,
            guardrail
        );

        // Note: Enhanced processor integration would require pipeline modification
        if (llmService) {
            console.log('LLM service available for enhanced processing');
        }

        // Create service
        service = new AmountDetectionService(pipelineBuilder);
    });

    afterAll(async () => {
        // Clean up OCR service
        if (ocrService) {
            await ocrService.terminate();
        }
    });

    describe('Text Processing with AI Enhancement', () => {
        it('should process medical document text successfully', async () => {
            const document: IDocument = {
                content: `Medical Bill - Dr. Smith's Clinic
Patient: John Doe
Date: 2024-01-15

Services:
- Consultation: INR 500.00
- Lab Tests: INR 750.00
- Medication: INR 200.00

Subtotal: INR 1,450.00
Insurance Coverage: INR 300.00
Total Amount: INR 1,150.00
Paid: INR 500.00
Due: INR 650.00`,
                type: 'text'
            };

            const result = await service.detectAmounts(document);

            expect(result).toHaveProperty('status');
            expect(result).toHaveProperty('currency');
            
            if ('currency' in result) {
                expect(result.currency).toBe('INR');
            }

            if ('amounts' in result) {
                expect(result.amounts).toBeDefined();
                expect(Array.isArray(result.amounts)).toBe(true);
                expect(result.amounts.length).toBeGreaterThan(0);

                // Check for specific amount types
                const amountTypes = result.amounts.map(a => a.type);
                expect(amountTypes).toContain('total_bill');
            }
        });

        it('should handle OCR-like text with errors', async () => {
            const document: IDocument = {
                content: `Med1cal B1ll
Tota1 Amount: INR 1,25O.OO
Pa1d: INR 5OO.OO
Due: INR 75O.OO`,
                type: 'text'
            };

            const result = await service.detectAmounts(document);

            expect(result).toHaveProperty('status');
            expect(result).toHaveProperty('currency');

            if ('amounts' in result) {
                expect(result.amounts).toBeDefined();
                expect(Array.isArray(result.amounts)).toBe(true);
            }
        });

        it('should process invoice with multiple currencies', async () => {
            const document: IDocument = {
                content: `International Medical Invoice
Services: $500.00 USD
Consultation: €300.00 EUR
Lab Tests: ₹2,500.00 INR
Total: $500.00 USD`,
                type: 'text'
            };

            const result = await service.detectAmounts(document);

            expect(result).toHaveProperty('status');
            expect(result).toHaveProperty('currency');

            if ('amounts' in result) {
                expect(result.amounts).toBeDefined();
                expect(Array.isArray(result.amounts)).toBe(true);
            }
        });
    });

    describe('Batch Processing', () => {
        it('should process multiple documents in batch', async () => {
            const documents: IDocument[] = [
                {
                    content: "Medical Bill\nTotal: INR 1,000\nPaid: INR 500",
                    type: 'text'
                },
                {
                    content: "Prescription\nMedicine A: ₹800\nMedicine B: ₹600",
                    type: 'text'
                },
                {
                    content: "Insurance Claim\nAmount: $1,200\nDeductible: $200",
                    type: 'text'
                }
            ];

            const results = await service.detectAmountsBatch(documents);

            expect(results).toHaveLength(3);
            expect(Array.isArray(results)).toBe(true);

            results.forEach(result => {
                expect(result).toHaveProperty('status');
                expect(result).toHaveProperty('currency');
            });
        });
    });

    describe('Error Handling', () => {
        it('should handle empty documents gracefully', async () => {
            const document: IDocument = {
                content: "",
                type: 'text'
            };

            const result = await service.detectAmounts(document);

            expect(result).toHaveProperty('status');
            expect(result.status).toBe('no_amounts_found');
        });

        it('should handle documents with no monetary amounts', async () => {
            const document: IDocument = {
                content: "This is a document with no monetary amounts or currency symbols.",
                type: 'text'
            };

            const result = await service.detectAmounts(document);

            expect(result).toHaveProperty('status');
            expect(result.status).toBe('no_amounts_found');
        });
    });

    describe('LLM Service Integration', () => {
        it('should enhance text extraction when LLM is available', async () => {
            if (!llmService) {
                console.log('Skipping LLM test - service not available');
                return;
            }

            const corruptedText = "Med1cal B1ll\nTota1: INR 1,25O.OO\nPa1d: INR 5OO.OO";
            const enhancedText = await llmService.enhanceTextExtraction(corruptedText);

            expect(enhancedText).toBeDefined();
            expect(typeof enhancedText).toBe('string');
            expect(enhancedText.length).toBeGreaterThan(0);
        });

        it('should classify amount contexts when LLM is available', async () => {
            if (!llmService) {
                console.log('Skipping LLM test - service not available');
                return;
            }

            const text = "Total Amount: INR 1,250.00\nPaid: INR 500.00\nDue: INR 750.00";
            const amounts = [1250, 500, 750];
            const classifications = await llmService.classifyAmountContext(text, amounts);

            expect(classifications).toBeDefined();
            expect(Array.isArray(classifications)).toBe(true);
            expect(classifications.length).toBe(amounts.length);

            classifications.forEach(classification => {
                expect(classification).toHaveProperty('amount');
                expect(classification).toHaveProperty('context');
                expect(classification).toHaveProperty('confidence');
            });
        });
    });
});
