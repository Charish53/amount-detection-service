import { AmountDetectionService } from '../src/services/AmountDetectionService';
import { AmountDetectionPipelineBuilder } from '../src/builders/AmountDetectionPipelineBuilder';
import { OcrService } from '../src/services/OcrService';
import { RegexContextStrategy } from '../src/strategies/RegexContextStrategy';
import { SimpleGuardrail } from '../src/strategies/SimpleGuardrail';
import { IDocument } from '../src/interfaces/IDocument';

describe('AmountDetectionService', () => {
    let service: AmountDetectionService;
    let pipelineBuilder: AmountDetectionPipelineBuilder;

    beforeEach(() => {
        const ocrEngine = new OcrService();
        const contextStrategy = new RegexContextStrategy();
        const guardrail = new SimpleGuardrail(0.2);

        pipelineBuilder = new AmountDetectionPipelineBuilder(
            ocrEngine,
            contextStrategy,
            guardrail
        );

        service = new AmountDetectionService(pipelineBuilder);
    });

    describe('detectAmounts', () => {
        it('should process a valid medical document successfully', async () => {
            const document: IDocument = {
                content: "Medical Bill\nTotal Amount: INR 1,250.00\nPaid: INR 500.00\nDue: INR 750.00",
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

        it('should handle invalid documents gracefully', async () => {
            const document: IDocument = {
                content: "Invalid document with no amounts",
                type: 'text'
            };

            const result = await service.detectAmounts(document);

            expect(result).toHaveProperty('status');
            expect(result.status).toBe('no_amounts_found');
        });

        it('should process batch documents', async () => {
            const documents: IDocument[] = [
                {
                    content: "Total: INR 1,000",
                    type: 'text'
                },
                {
                    content: "Paid: INR 500",
                    type: 'text'
                }
            ];

            const results = await service.detectAmountsBatch(documents);

            expect(results).toHaveLength(2);
            expect(Array.isArray(results)).toBe(true);
        });
    });
});
