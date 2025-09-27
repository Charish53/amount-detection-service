import { OcrTextExtractionProcessor } from '../../src/processors/OcrTextExtractionProcessor';
import { OcrService } from '../../src/services/OcrService';
import { IDocument } from '../../src/interfaces/IDocument';

describe('OcrTextExtractionProcessor', () => {
    let processor: OcrTextExtractionProcessor;
    let mockOcrService: OcrService;

    beforeEach(() => {
        mockOcrService = new OcrService();
        processor = new OcrTextExtractionProcessor(mockOcrService);
    });

    describe('process', () => {
        it('should extract text and tokens from a valid document', async () => {
            const document: IDocument = {
                content: "Medical Bill\nTotal Amount: INR 1,250.00\nPaid: INR 500.00",
                type: 'text'
            };

            const result = await processor.process(document);

            expect(result).toHaveProperty('rawText');
            expect(result).toHaveProperty('rawTokens');
            expect(result).toHaveProperty('currencyHint');
            expect(result).toHaveProperty('confidence');
            expect(result).toHaveProperty('status');

            if ('rawTokens' in result) {
                expect(result.rawTokens.length).toBeGreaterThan(0);
                expect(result.currencyHint).toBe('INR');
                expect(result.status).toBe('ok');
            }
        });

        it('should handle documents with no amounts', async () => {
            const document: IDocument = {
                content: "This is a document with no monetary amounts",
                type: 'text'
            };

            const result = await processor.process(document);

            if ('status' in result) {
                expect(result.status).toBe('no_amounts_found');
            }
        });

        it('should extract currency hints correctly', async () => {
            const document: IDocument = {
                content: "Total: $1,000.00\nPaid: $500.00",
                type: 'text'
            };

            const result = await processor.process(document);

            if ('currencyHint' in result) {
                expect(result.currencyHint).toBe('USD');
            }
        });
    });
});
