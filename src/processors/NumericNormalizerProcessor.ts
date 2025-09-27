import { IAmountProcessor } from '../interfaces/IAmountProcessor';
import { RawExtractionResult } from '../models/RawExtractionResult';
import { NormalizationResult } from '../models/NormalizationResult';
import { GuardrailResult } from '../models/GuardrailResult';

/**
 * Processor responsible for Step 2: Numeric normalization.
 * Fixes OCR digit errors and maps to numbers.
 * 
 * Expected Output (JSON):
 * {
 *   "normalized_amounts": [1200,1000,200],
 *   "normalization_confidence": 0.82
 * }
 */
export class NumericNormalizerProcessor implements IAmountProcessor<RawExtractionResult, NormalizationResult> {
    private nextProcessor?: IAmountProcessor<any, any>;

    /**
     * Processes raw extraction result and normalizes numeric tokens.
     * @param input The raw extraction result to process.
     * @returns A Promise resolving to NormalizationResult or GuardrailResult.
     */
    async process(input: RawExtractionResult): Promise<NormalizationResult | GuardrailResult> {
        try {
            // If input status is not ok, pass it through
            if (input.status !== 'ok') {
                const result: NormalizationResult = {
                    normalizedAmounts: [],
                    normalizationConfidence: 0,
                    rawText: input.rawText,
                    rawTokens: input.rawTokens,
                    currencyHint: input.currencyHint,
                    status: input.status,
                    reason: input.reason
                };

                if (this.nextProcessor) {
                    return await this.nextProcessor.process(result);
                }
                return result;
            }

            // Normalize the raw tokens to numbers
            const normalizedAmounts = this.normalizeTokens(input.rawTokens);
            
            // Calculate confidence for normalization
            const normalizationConfidence = this.calculateNormalizationConfidence(
                input.rawTokens, 
                normalizedAmounts, 
                input.confidence
            );

            // Determine status
            const status = this.determineStatus(normalizedAmounts, normalizationConfidence);

            const result: NormalizationResult = {
                normalizedAmounts,
                normalizationConfidence,
                rawText: input.rawText,
                rawTokens: input.rawTokens,
                currencyHint: input.currencyHint,
                status,
                reason: status !== 'ok' ? this.getStatusReason(status) : undefined
            };

            // Check if guardrail should be triggered
            if (this.shouldTriggerGuardrail(normalizationConfidence, status)) {
                return {
                    status: 'no_amounts_found',
                    reason: `Low confidence normalization: ${normalizationConfidence.toFixed(2)}`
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
                reason: `Normalization failed: ${error instanceof Error ? error.message : 'Unknown error'}`
            };
        }
    }

    /**
     * Normalizes raw tokens to numeric values.
     * @param tokens Array of raw token strings.
     * @returns Array of normalized numbers.
     */
    private normalizeTokens(tokens: string[]): number[] {
        const normalizedAmounts: number[] = [];

        for (const token of tokens) {
            try {
                // Remove currency symbols and clean the token
                const cleanedToken = this.cleanToken(token);
                
                // Fix OCR digit errors before parsing
                const correctedToken = this.fixOcrDigitErrors(cleanedToken);
                
                // Convert to number
                const number = this.parseNumber(correctedToken);
                
                if (!isNaN(number) && number > 0) {
                    normalizedAmounts.push(number);
                }
            } catch (error) {
                // Skip invalid tokens
                console.warn(`Failed to normalize token: ${token}`, error);
            }
        }

        return normalizedAmounts;
    }

    /**
     * Fixes common OCR digit errors by replacing commonly confused characters.
     * @param token The token to correct.
     * @returns Token with OCR errors corrected.
     */
    private fixOcrDigitErrors(token: string): string {
        // Common OCR digit substitutions
        const ocrCorrections: { [key: string]: string } = {
            // Digit 0 confusions
            'O': '0',  // Letter O -> Digit 0
            'o': '0',  // Lowercase o -> Digit 0
            'Q': '0',  // Letter Q -> Digit 0 (in some fonts)
            
            // Digit 1 confusions
            'l': '1',  // Lowercase l -> Digit 1
            'I': '1',  // Letter I -> Digit 1
            '|': '1',  // Pipe symbol -> Digit 1
            
            // Digit 2 confusions
            'Z': '2',  // Letter Z -> Digit 2 (in some fonts)
            
            // Digit 5 confusions
            'S': '5',  // Letter S -> Digit 5
            
            // Digit 6 confusions
            'G': '6',  // Letter G -> Digit 6
            
            // Digit 8 confusions
            'B': '8',  // Letter B -> Digit 8
            
            // Digit 9 confusions
            'g': '9',  // Lowercase g -> Digit 9
            'q': '9',  // Lowercase q -> Digit 9
        };

        let correctedToken = token;
        
        // Apply corrections character by character
        for (let i = 0; i < correctedToken.length; i++) {
            const char = correctedToken[i];
            if (char && ocrCorrections[char]) {
                correctedToken = correctedToken.substring(0, i) + ocrCorrections[char] + correctedToken.substring(i + 1);
            }
        }
        
        return correctedToken;
    }

    /**
     * Cleans a token by removing currency symbols and extra characters.
     * @param token The raw token to clean.
     * @returns Cleaned token string.
     */
    private cleanToken(token: string): string {
        // Remove currency symbols
        let cleaned = token.replace(/[$₹€£]|INR|USD|EUR|GBP|Rs\.?/gi, '').trim();
        
        // Remove commas (thousands separators)
        cleaned = cleaned.replace(/,/g, '');
        
        // Handle cases like "1,250.00" -> "1250.00"
        if (cleaned.includes('.')) {
            const parts = cleaned.split('.');
            if (parts.length === 2 && parts[1] && parts[1].length <= 2) {
                // Valid decimal format
                cleaned = parts[0] + '.' + parts[1];
            } else {
                // Invalid decimal format, treat as whole number
                cleaned = parts[0] || '';
            }
        }
        
        return cleaned;
    }

    /**
     * Parses a cleaned token string to a number.
     * @param cleanedToken The cleaned token string.
     * @returns Parsed number.
     */
    private parseNumber(cleanedToken: string): number {
        const number = parseFloat(cleanedToken);
        
        // Validate the number
        if (isNaN(number) || !isFinite(number)) {
            throw new Error(`Invalid number: ${cleanedToken}`);
        }
        
        return number;
    }

    /**
     * Calculates confidence score for normalization.
     * @param rawTokens Original raw tokens.
     * @param normalizedAmounts Successfully normalized amounts.
     * @param previousConfidence Previous step confidence.
     * @returns Normalization confidence score.
     */
    private calculateNormalizationConfidence(
        rawTokens: string[], 
        normalizedAmounts: number[], 
        previousConfidence: number
    ): number {
        if (rawTokens.length === 0) {
            return 0;
        }

        // Base confidence from previous step
        let confidence = previousConfidence * 0.8;

        // Increase confidence based on successful normalization rate
        const successRate = normalizedAmounts.length / rawTokens.length;
        confidence += successRate * 0.2;

        // Calculate OCR correction rate to adjust confidence
        const correctionRate = this.calculateOcrCorrectionRate(rawTokens);
        
        // If many OCR corrections were made, slightly reduce confidence
        // but not too much since corrections improve accuracy
        if (correctionRate > 0.3) {
            confidence *= 0.95; // Small reduction for high correction rate
        } else if (correctionRate > 0.1) {
            confidence *= 0.98; // Very small reduction for moderate correction rate
        }

        return Math.min(confidence, 1.0);
    }

    /**
     * Calculates the rate of OCR corrections made during normalization.
     * @param rawTokens Original raw tokens.
     * @returns Rate of tokens that required OCR corrections (0.0 to 1.0).
     */
    private calculateOcrCorrectionRate(rawTokens: string[]): number {
        let totalCorrections = 0;
        let totalCharacters = 0;

        for (const token of rawTokens) {
            const cleanedToken = this.cleanToken(token);
            const correctedToken = this.fixOcrDigitErrors(cleanedToken);
            
            totalCharacters += cleanedToken.length;
            
            // Count characters that were corrected
            for (let i = 0; i < cleanedToken.length; i++) {
                if (cleanedToken[i] !== correctedToken[i]) {
                    totalCorrections++;
                }
            }
        }

        return totalCharacters > 0 ? totalCorrections / totalCharacters : 0;
    }

    /**
     * Determines the status based on normalized amounts and confidence.
     * @param normalizedAmounts The normalized amounts.
     * @param confidence The confidence score.
     * @returns Status string.
     */
    private determineStatus(normalizedAmounts: number[], confidence: number): 'ok' | 'no_amounts_found' | 'document_too_noisy' {
        if (normalizedAmounts.length === 0) {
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
                return 'No valid numeric amounts could be normalized';
            case 'document_too_noisy':
                return 'Normalization confidence too low due to poor data quality';
            default:
                return 'Unknown status';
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
