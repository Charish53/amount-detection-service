"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OcrTextExtractionProcessor = void 0;
/**
 * Processor responsible for Step 1: OCR text extraction and initial token identification.
 * Extracts raw text from documents and identifies potential numeric tokens.
 */
class OcrTextExtractionProcessor {
    constructor(ocrEngine) {
        this.ocrEngine = ocrEngine;
    }
    /**
     * Processes the input document through OCR and extracts raw tokens.
     * @param input The input document to process.
     * @returns A Promise resolving to RawExtractionResult or GuardrailResult.
     */
    async process(input) {
        try {
            // Perform OCR to extract raw text
            const rawText = await this.ocrEngine.performOcr(input.content);
            // Extract numeric tokens from the text
            const rawTokens = this.extractNumericTokens(rawText);
            // Extract currency hint
            const currencyHint = this.extractCurrencyHint(rawText);
            // Calculate confidence based on token count and text quality
            const confidence = this.calculateConfidence(rawText, rawTokens);
            // Determine status
            const status = this.determineStatus(rawTokens, confidence);
            const result = {
                rawText,
                rawTokens,
                currencyHint,
                confidence,
                status,
                reason: status !== 'ok' ? this.getStatusReason(status) : undefined
            };
            // Check if guardrail should be triggered
            if (this.shouldTriggerGuardrail(confidence, status)) {
                return {
                    status: 'no_amounts_found',
                    reason: `Low confidence OCR extraction: ${confidence.toFixed(2)}`
                };
            }
            // Pass to next processor if available
            if (this.nextProcessor) {
                return await this.nextProcessor.process(result);
            }
            return result;
        }
        catch (error) {
            return {
                status: 'no_amounts_found',
                reason: `OCR processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`
            };
        }
    }
    /**
     * Extracts numeric tokens from the raw text using regex patterns.
     * @param text The raw text to extract tokens from.
     * @returns Array of numeric token strings.
     */
    extractNumericTokens(text) {
        // Pattern to match various numeric formats including currency symbols
        const numericPattern = /(?:\$|₹|Rs\.?|INR|USD|EUR|GBP)?\s*[\d,]+\.?\d*/gi;
        const matches = text.match(numericPattern) || [];
        // Clean up the tokens (remove extra spaces, normalize currency symbols)
        return matches.map(token => token.trim()).filter(token => token.length > 0);
    }
    /**
     * Extracts currency hint from the text.
     * @param text The raw text to analyze.
     * @returns Currency hint string.
     */
    extractCurrencyHint(text) {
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
     * Calculates confidence score based on text quality and token count.
     * @param text The raw text.
     * @param tokens The extracted tokens.
     * @returns Confidence score between 0 and 1.
     */
    calculateConfidence(text, tokens) {
        let confidence = 0.5; // Base confidence
        // Increase confidence based on token count
        if (tokens.length > 0) {
            confidence += Math.min(tokens.length * 0.1, 0.3);
        }
        // Increase confidence based on text length (more text = more context)
        if (text.length > 50) {
            confidence += 0.1;
        }
        // Increase confidence if currency symbols are present
        if (/[$₹€£]|INR|USD|EUR|GBP/i.test(text)) {
            confidence += 0.1;
        }
        return Math.min(confidence, 1.0);
    }
    /**
     * Determines the status based on tokens and confidence.
     * @param tokens The extracted tokens.
     * @param confidence The confidence score.
     * @returns Status string.
     */
    determineStatus(tokens, confidence) {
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
    getStatusReason(status) {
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
    shouldTriggerGuardrail(confidence, status) {
        return confidence < 0.2 || status === 'no_amounts_found';
    }
    /**
     * Sets the next processor in the chain.
     * @param next The next processor.
     * @returns The next processor for chaining.
     */
    setNext(next) {
        this.nextProcessor = next;
        return next;
    }
    /**
     * Gets the next processor in the chain.
     * @returns The next processor or undefined.
     */
    getNext() {
        return this.nextProcessor;
    }
}
exports.OcrTextExtractionProcessor = OcrTextExtractionProcessor;
//# sourceMappingURL=OcrTextExtractionProcessor.js.map