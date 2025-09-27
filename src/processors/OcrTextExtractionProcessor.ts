import { IAmountProcessor } from '../interfaces/IAmountProcessor';
import { IDocument } from '../interfaces/IDocument';
import { IOcrEngine } from '../interfaces/IOcrEngine';
import { RawExtractionResult } from '../models/RawExtractionResult';
import { GuardrailResult } from '../models/GuardrailResult';

/**
 * Processor responsible for Step 1: OCR text extraction and initial token identification.
 * Extracts raw text from documents and identifies potential numeric tokens.
 */
export class OcrTextExtractionProcessor implements IAmountProcessor<IDocument, RawExtractionResult> {
    private nextProcessor?: IAmountProcessor<any, any>;
    private ocrEngine: IOcrEngine;

    constructor(ocrEngine: IOcrEngine) {
        this.ocrEngine = ocrEngine;
    }

    /**
     * Processes the input document through OCR and extracts raw tokens.
     * @param input The input document to process.
     * @returns A Promise resolving to RawExtractionResult or GuardrailResult.
     */
    async process(input: IDocument): Promise<RawExtractionResult | GuardrailResult> {
        try {
            // Perform OCR to extract raw text
            const rawText = await this.ocrEngine.performOcr(input.content);
            
            // Extract numeric tokens from the text
            const rawTokens = this.extractNumericTokens(rawText);
            
            // Debug logging
            console.log(`OCR Text Length: ${rawText.length}, Extracted Tokens: ${rawTokens.length} -> [${rawTokens.join(', ')}]`);
            
            // Extract currency hint
            const currencyHint = this.extractCurrencyHint(rawText);
            
            // Calculate confidence based on token count and text quality
            const confidence = this.calculateConfidence(rawText, rawTokens);
            
            // Determine status
            const status = this.determineStatus(rawTokens, confidence);
            
            const result: RawExtractionResult = {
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
        } catch (error) {
            return {
                status: 'no_amounts_found',
                reason: `OCR processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`
            };
        }
    }

    /**
     * Extracts numeric tokens from the raw text using smart filtering.
     * @param text The raw text to extract tokens from.
     * @returns Array of numeric token strings.
     */
    private extractNumericTokens(text: string): string[] {
        const potentialTokens: string[] = [];
        
        // PRIORITY 1: Currency symbols with amounts (highest priority)
        const currencyPatterns = [
            /Rs\.?\s*[\d,]+\.?\d*/gi,
            /₹\s*[\d,]+\.?\d*/gi,
            /INR\s*[\d,]+\.?\d*/gi,
            /\$\s*[\d,]+\.?\d*/gi,
            /€\s*[\d,]+\.?\d*/gi,
            /£\s*[\d,]+\.?\d*/gi
        ];
        
        for (const pattern of currencyPatterns) {
            const matches = text.match(pattern) || [];
            potentialTokens.push(...matches.map(m => m.trim()));
        }
        
        // PRIORITY 2: Numbers in very specific monetary context (without currency symbols)
        const contextPattern = /(?:total\s+billed|payable|paid\s*:?|due\s*:?|balance\s*:?)\s*:?\s*[\d,]+\.?\d*/gi;
        const contextMatches = text.match(contextPattern) || [];
        for (const match of contextMatches) {
            const numberMatch = match.match(/[\d,]+\.?\d*/);
            if (numberMatch && numberMatch[0]) {
                const number = parseFloat(numberMatch[0].replace(/,/g, ''));
                // Only add if it's a reasonable monetary amount
                if (number >= 50 && number <= 10000) {
                    potentialTokens.push(numberMatch[0]);
                }
            }
        }
        
        // PRIORITY 3: Standalone reasonable amounts (filter out obvious non-amounts)
        const standalonePattern = /\b[\d,]+\.?\d*\b/gi;
        const standaloneMatches = text.match(standalonePattern) || [];
        
        for (const match of standaloneMatches) {
            const cleanMatch = match.replace(/,/g, '');
            const number = parseFloat(cleanMatch);
            
            // Filter out obvious non-amounts
            if (this.isLikelyMonetaryAmount(match, number, text)) {
                potentialTokens.push(match);
            }
        }
        
        // Remove duplicates and return
        return [...new Set(potentialTokens)].filter(token => token.length > 0);
    }

    /**
     * Determines if a number is likely to be a monetary amount
     * @param token The original token
     * @param number The parsed number
     * @param context The full text context
     * @returns True if likely a monetary amount
     */
    private isLikelyMonetaryAmount(token: string, number: number, context: string): boolean {
        // Skip if already included with currency symbol
        const tokenIndex = context.indexOf(token);
        const surroundingText = context.substring(Math.max(0, tokenIndex - 20), Math.min(context.length, tokenIndex + token.length + 20));
        if (/Rs\.?|₹|INR|\$|€|£/.test(surroundingText)) {
            return false; // Already captured in currency patterns
        }
        
        // MUCH MORE LENIENT FILTERING for OCR results
        
        // Basic sanity checks
        if (number <= 0) return false;
        if (token.length === 1 && number < 10) return false; // Single digit < 10
        
        // Filter out obvious non-monetary patterns
        if (number > 1900 && number < 2030) return false; // Years
        if (token.length === 6 && number > 100000) return false; // Postal codes
        if (token.length >= 10) return false; // Very long numbers (phone, etc.)
        
        // Check for monetary context (much more permissive)
        const beforeToken = context.substring(Math.max(0, tokenIndex - 50), tokenIndex).toLowerCase();
        const afterToken = context.substring(tokenIndex + token.length, Math.min(context.length, tokenIndex + token.length + 50)).toLowerCase();
        const nearbyContext = (beforeToken + " " + afterToken).toLowerCase();
        
        // Accept if in any monetary context
        const monetaryKeywords = /(?:total|amount|bill|paid|due|balance|payment|received|cost|price|fee|charge|payable|owed)/;
        if (monetaryKeywords.test(nearbyContext)) {
            return true;
        }
        
        // Accept reasonable amounts even without context (for OCR reliability)
        if (number >= 10 && number <= 100000) {
            return true;
        }
        
        return false;
    }

    /**
     * Extracts currency hint from the text.
     * @param text The raw text to analyze.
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
     * Calculates confidence score based on text quality and token count.
     * @param text The raw text.
     * @param tokens The extracted tokens.
     * @returns Confidence score between 0 and 1.
     */
    private calculateConfidence(text: string, tokens: string[]): number {
        let confidence = 0.6; // Higher base confidence for OCR (was 0.5)

        // Increase confidence based on token count
        if (tokens.length > 0) {
            confidence += Math.min(tokens.length * 0.1, 0.2);
        }

        // Increase confidence based on text length (more text = more context)
        if (text.length > 50) {
            confidence += 0.1;
        }

        // Increase confidence if currency symbols are present
        if (/[$₹€£]|INR|USD|EUR|GBP/i.test(text)) {
            confidence += 0.1;
        }

        // Bonus for receipt-like keywords
        if (/total|amount|paid|due|bill|receipt|invoice/i.test(text)) {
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
    private determineStatus(tokens: string[], confidence: number): 'ok' | 'no_amounts_found' | 'document_too_noisy' {
        if (tokens.length === 0) {
            return 'no_amounts_found';
        }
        
        // More lenient threshold for OCR processing (was 0.3, now 0.2)
        if (confidence < 0.2) {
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
        // Very lenient confidence threshold for OCR (0.3 instead of 0.4)
        // Native Tesseract often produces good results even with moderate confidence
        const confidenceThreshold = 0.3;
        const shouldTrigger = confidence < confidenceThreshold || status === 'no_amounts_found';
        
        // Debug logging
        console.log(`OCR Guardrail Check: confidence=${confidence.toFixed(2)}, status=${status}, threshold=${confidenceThreshold}, shouldTrigger=${shouldTrigger}`);
        
        return shouldTrigger;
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
