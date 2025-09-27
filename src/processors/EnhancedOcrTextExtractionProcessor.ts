import { IAmountProcessor } from '../interfaces/IAmountProcessor';
import { IDocument } from '../interfaces/IDocument';
import { RawExtractionResult } from '../models/RawExtractionResult';
import { OcrService } from '../services/OcrService';
import { LlmService } from '../services/LlmService';

/**
 * Enhanced OCR text extraction processor that integrates Tesseract OCR and LLM services
 * for improved accuracy and context understanding.
 */
export class EnhancedOcrTextExtractionProcessor implements IAmountProcessor<IDocument, RawExtractionResult> {
    private ocrService: OcrService;
    private llmService: LlmService;
    private nextProcessor?: IAmountProcessor<any, any>;

    constructor(ocrService: OcrService, llmService: LlmService) {
        this.ocrService = ocrService;
        this.llmService = llmService;
    }

    /**
     * Sets the next processor in the chain of responsibility.
     */
    setNext(next: IAmountProcessor<any, any>): IAmountProcessor<any, any> {
        this.nextProcessor = next;
        return next;
    }

    /**
     * Gets the next processor in the chain.
     */
    getNext(): IAmountProcessor<any, any> | undefined {
        return this.nextProcessor;
    }

    /**
     * Processes a document to extract raw text and tokens using OCR and LLM enhancement
     * @param input The document to process
     * @returns Raw extraction result with enhanced text
     */
    async process(input: IDocument): Promise<RawExtractionResult> {
        try {
            // Step 1: Perform OCR on the document
            let rawText: string;
            let confidence: number = 0.8; // Default confidence for text input

            if (input.type === 'image' && input.content instanceof Buffer) {
                rawText = await this.ocrService.performOcr(input.content);
                confidence = await this.ocrService.getConfidence() / 100; // Convert to 0-1 scale
            } else if (typeof input.content === 'string') {
                rawText = input.content;
                confidence = 0.9; // Higher confidence for direct text input
            } else {
                throw new Error('Invalid document content type');
            }

            // Step 2: Enhance text using LLM
            const enhancedText = await this.llmService.enhanceTextExtraction(rawText);

            // Step 3: Extract tokens and currency hints
            const rawTokens = this.extractTokens(enhancedText);
            const currencyHint = this.extractCurrencyHint(enhancedText);

            // Step 4: Validate amounts using LLM
            const amounts = rawTokens.filter(token => this.isNumericToken(token)).map(token => parseFloat(token.replace(/[₹$€£¥₽₩₪₦₨₫₡₱₴₸₼₾₿,]/g, '')));
            const validation = await this.llmService.validateAmounts(enhancedText, amounts);

            // Adjust confidence based on validation
            if (!validation.valid) {
                confidence *= 0.7; // Reduce confidence if validation fails
            }

            return {
                rawText: enhancedText,
                rawTokens,
                currencyHint,
                confidence: Math.max(0.1, confidence), // Ensure minimum confidence
                status: rawTokens.length > 0 ? 'ok' : 'no_amounts_found',
                reason: validation.valid ? undefined : validation.reason
            };

        } catch (error) {
            return {
                rawText: '',
                rawTokens: [],
                currencyHint: 'USD',
                confidence: 0,
                status: 'no_amounts_found',
                reason: error instanceof Error ? error.message : 'Unknown error'
            };
        }
    }

    /**
     * Extracts tokens from text, focusing on potential monetary amounts
     * @param text The text to tokenize
     * @returns Array of tokens
     */
    private extractTokens(text: string): string[] {
        // Split by common delimiters and filter for potential amounts
        const tokens = text
            .split(/[\s\n\r\t,;:]+/)
            .filter(token => token.length > 0)
            .map(token => token.trim());

        // Focus on tokens that might contain monetary amounts
        const amountTokens = tokens.filter(token => 
            this.isNumericToken(token) || 
            this.containsCurrencySymbol(token) ||
            this.isAmountLike(token)
        );

        return amountTokens.length > 0 ? amountTokens : tokens;
    }

    /**
     * Checks if a token represents a numeric value
     * @param token The token to check
     * @returns True if the token is numeric
     */
    private isNumericToken(token: string): boolean {
        // Remove currency symbols and commas, then check if numeric
        const cleaned = token.replace(/[₹$€£¥₽₩₪₦₨₫₡₱₴₸₼₾₿,]/g, '');
        return !isNaN(parseFloat(cleaned)) && isFinite(parseFloat(cleaned));
    }

    /**
     * Checks if a token contains currency symbols
     * @param token The token to check
     * @returns True if the token contains currency symbols
     */
    private containsCurrencySymbol(token: string): boolean {
        const currencySymbols = /[₹$€£¥₽₩₪₦₨₫₡₱₴₸₼₾₿]/;
        return currencySymbols.test(token);
    }

    /**
     * Checks if a token looks like it might be an amount
     * @param token The token to check
     * @returns True if the token looks like an amount
     */
    private isAmountLike(token: string): boolean {
        // Check for patterns like "1,250.00", "Rs. 500", "INR 1000", etc.
        const amountPatterns = [
            /^\d{1,3}(,\d{3})*(\.\d{2})?$/, // 1,250.00
            /^(Rs\.?|INR|USD|EUR|GBP)\s*\d+/, // Rs. 500, INR 1000
            /^\d+\.\d{2}$/, // 250.00
            /^\d+$/ // 250
        ];

        return amountPatterns.some(pattern => pattern.test(token));
    }

    /**
     * Extracts currency hint from the text
     * @param text The text to analyze
     * @returns Currency code or symbol
     */
    private extractCurrencyHint(text: string): string {
        const currencyPatterns = [
            { pattern: /INR|₹|Rs\.?/i, currency: 'INR' },
            { pattern: /USD|\$/i, currency: 'USD' },
            { pattern: /EUR|€/i, currency: 'EUR' },
            { pattern: /GBP|£/i, currency: 'GBP' },
            { pattern: /JPY|¥/i, currency: 'JPY' }
        ];

        for (const { pattern, currency } of currencyPatterns) {
            if (pattern.test(text)) {
                return currency;
            }
        }

        return 'USD'; // Default currency
    }
}
