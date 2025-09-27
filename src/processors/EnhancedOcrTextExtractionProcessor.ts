import { IAmountProcessor } from '../interfaces/IAmountProcessor';
import { IDocument } from '../interfaces/IDocument';
import { RawExtractionResult } from '../models/RawExtractionResult';
import { GuardrailResult } from '../models/GuardrailResult';
import { IOcrEngine } from '../interfaces/IOcrEngine';
import { ILlmService } from '../services/LlmService';

/**
 * Enhanced OCR text extraction processor that integrates Tesseract OCR and LLM services
 * for improved accuracy and context understanding.
 * 
 * Step 1: OCR/Text Extraction
 * - Extract raw numeric tokens from bills/receipts
 * - Use LLM to enhance OCR text quality
 * - Return structured JSON with raw tokens and confidence
 */
export class EnhancedOcrTextExtractionProcessor implements IAmountProcessor<IDocument, RawExtractionResult> {
    private ocrEngine: IOcrEngine;
    private llmService: ILlmService;
    private nextProcessor?: IAmountProcessor<any, any>;

    constructor(ocrEngine: IOcrEngine, llmService: ILlmService) {
        this.ocrEngine = ocrEngine;
        this.llmService = llmService;
    }

    /**
     * Processes a document to extract raw text and tokens using OCR and LLM enhancement
     * @param input The document to process
     * @returns Raw extraction result with enhanced text
     */
    async process(input: IDocument): Promise<RawExtractionResult | GuardrailResult> {
        try {
            // Step 1: Perform OCR on the document
            let rawText: string;
            let confidence: number = 0.8; // Default confidence for text input

            if (input.type === 'image' && input.content instanceof Buffer) {
                rawText = await this.ocrEngine.performOcr(input.content);
                confidence = await this.ocrEngine.getConfidence() / 100; // Convert to 0-1 scale
            } else if (typeof input.content === 'string') {
                rawText = input.content;
                confidence = 0.9; // Higher confidence for direct text input
            } else {
                throw new Error('Invalid document content type');
            }

            // Step 2: Enhance text using LLM for OCR error correction
            const enhancedText = await this.llmService.enhanceTextExtraction(rawText);

            // Step 3: Extract tokens and currency hints
            const rawTokens = this.extractNumericTokens(enhancedText);
            const currencyHint = this.extractCurrencyHint(enhancedText);

            // Step 4: Calculate confidence based on enhancement quality
            const finalConfidence = this.calculateConfidence(rawText, enhancedText, rawTokens, confidence);

            // Step 5: Determine status
            const status = this.determineStatus(rawTokens, finalConfidence);

            const result: RawExtractionResult = {
                rawText: enhancedText,
                rawTokens,
                currencyHint,
                confidence: finalConfidence,
                status,
                reason: status !== 'ok' ? this.getStatusReason(status) : undefined
            };

            // Check if guardrail should be triggered
            if (this.shouldTriggerGuardrail(finalConfidence, status)) {
                return {
                    status: 'no_amounts_found',
                    reason: `Low confidence OCR extraction: ${finalConfidence.toFixed(2)}`
                };
            }

            // Pass to next processor if available
            if (this.nextProcessor) {
                return await this.nextProcessor.process(result);
            }

            return result;

        } catch (error) {
            return {
                status: 'no_amounts_found',
                reason: `OCR processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`
            };
        }
    }

    /**
     * Extracts numeric tokens from the enhanced text using regex patterns.
     * @param text The enhanced text to extract tokens from.
     * @returns Array of numeric token strings.
     */
    private extractNumericTokens(text: string): string[] {
        // Pattern to match various numeric formats including currency symbols
        const numericPattern = /(?:\$|₹|Rs\.?|INR|USD|EUR|GBP)?\s*[\d,]+\.?\d*/gi;
        const matches = text.match(numericPattern) || [];
        
        // Clean up the tokens (remove extra spaces, normalize currency symbols)
        return matches.map(token => token.trim()).filter(token => token.length > 0);
    }

    /**
     * Extracts currency hint from the text.
     * @param text The text to analyze.
     * @returns Currency hint string.
     */
    private extractCurrencyHint(text: string): string {
        const currencyPatterns = [
            { pattern: /INR|₹|Rs\.?/gi, currency: 'INR' },
            { pattern: /USD|\$/gi, currency: 'USD' },
            { pattern: /EUR|€/gi, currency: 'EUR' },
            { pattern: /GBP|£/gi, currency: 'GBP' }
        ];

        for (const { pattern, currency } of currencyPatterns) {
            if (pattern.test(text)) {
                return currency;
            }
        }

        return 'INR'; // Default to INR for Indian context
    }

    /**
     * Calculates confidence score based on text quality, enhancement, and token count.
     * @param originalText The original text.
     * @param enhancedText The LLM-enhanced text.
     * @param tokens The extracted tokens.
     * @param baseConfidence The base confidence from OCR.
     * @returns Confidence score between 0 and 1.
     */
    private calculateConfidence(
        originalText: string, 
        enhancedText: string, 
        tokens: string[], 
        baseConfidence: number
    ): number {
        let confidence = baseConfidence;

        // Increase confidence based on token count
        if (tokens.length > 0) {
            confidence += Math.min(tokens.length * 0.1, 0.3);
        }

        // Increase confidence based on text length (more text = more context)
        if (enhancedText.length > 50) {
            confidence += 0.1;
        }

        // Increase confidence if currency symbols are present
        if (/[$₹€£]|INR|USD|EUR|GBP/i.test(enhancedText)) {
            confidence += 0.1;
        }

        // Adjust confidence based on LLM enhancement quality
        if (enhancedText !== originalText) {
            // If LLM made changes, slightly increase confidence (it corrected errors)
            confidence += 0.05;
        }

        return Math.min(confidence, 1.0);
    }

    /**
     * Determines the status based on tokens and confidence.
     * @param tokens The extracted tokens.
     * @param confidence The confidence score.
     * @returns Status string.
     */
    private determineStatus(tokens: string[], confidence: number): 'ok' | 'no_amounts_found' | 'document_too_noisy' {
        if (tokens.length === 0) {
            return 'no_amounts_found';
        }
        
        if (confidence < 0.3) {
            return 'document_too_noisy';
        }
        
        return 'ok';
    }

    /**
     * Gets the reason for a non-ok status.
     * @param status The status.
     * @returns Reason string.
     */
    private getStatusReason(status: string): string {
        switch (status) {
            case 'no_amounts_found':
                return 'No numeric amounts found in the document';
            case 'document_too_noisy':
                return 'Document quality too low for reliable extraction';
            default:
                return '';
        }
    }

    /**
     * Determines if guardrail should be triggered.
     * @param confidence The confidence score.
     * @param status The status.
     * @returns True if guardrail should be triggered.
     */
    private shouldTriggerGuardrail(confidence: number, status: string): boolean {
        return confidence < 0.2 || status === 'no_amounts_found';
    }

    /**
     * Sets the next processor in the chain.
     * @param next The next processor.
     * @returns The next processor for chaining.
     */
    setNext(next: IAmountProcessor<any, any>): IAmountProcessor<any, any> {
        this.nextProcessor = next;
        return next;
    }

    /**
     * Gets the next processor in the chain.
     * @returns The next processor or undefined.
     */
    getNext(): IAmountProcessor<any, any> | undefined {
        return this.nextProcessor;
    }
}