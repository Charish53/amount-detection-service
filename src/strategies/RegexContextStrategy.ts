import { IContextStrategy } from '../interfaces/IContextStrategy';
import { ClassificationResult } from '../models/ClassificationResult';
import { ClassifiedAmount } from '../models/ClassificationResult';

/**
 * Regex-based context classification strategy.
 * Uses pattern matching to classify numeric amounts based on their surrounding text context.
 */
export class RegexContextStrategy implements IContextStrategy {
    private readonly classificationPatterns = [
        // Total amount patterns
        {
            pattern: /(?:total|bill|amount|sum|grand\s+total|final\s+amount)[\s:]*[$₹€£]?[\s]*[\d,]+\.?\d*/gi,
            type: 'total_bill',
            priority: 1
        },
        // Paid amount patterns
        {
            pattern: /(?:paid|payment|received|collected)[\s:]*[$₹€£]?[\s]*[\d,]+\.?\d*/gi,
            type: 'paid',
            priority: 2
        },
        // Due amount patterns
        {
            pattern: /(?:due|balance|outstanding|remaining|pending)[\s:]*[$₹€£]?[\s]*[\d,]+\.?\d*/gi,
            type: 'due',
            priority: 3
        },
        // Discount patterns
        {
            pattern: /(?:discount|deduction|rebate|off)[\s:]*[$₹€£]?[\s]*[\d,]+\.?\d*/gi,
            type: 'discount',
            priority: 4
        },
        // Tax patterns
        {
            pattern: /(?:tax|gst|vat|service\s+tax)[\s:]*[$₹€£]?[\s]*[\d,]+\.?\d*/gi,
            type: 'tax',
            priority: 5
        },
        // Subtotal patterns
        {
            pattern: /(?:subtotal|sub\s+total|base\s+amount)[\s:]*[$₹€£]?[\s]*[\d,]+\.?\d*/gi,
            type: 'subtotal',
            priority: 6
        }
    ];

    /**
     * Classifies raw numeric tokens into meaningful types based on context.
     * @param rawText The full raw text extracted from the document.
     * @param rawTokens The array of raw numeric tokens found.
     * @param currencyHint An optional hint about the currency.
     * @returns A Promise resolving to a ClassificationResult containing labeled amounts and confidence.
     */
    async classify(rawText: string, rawTokens: string[], currencyHint?: string): Promise<ClassificationResult> {
        try {
            const classifiedAmounts: ClassifiedAmount[] = [];
            const usedTokens = new Set<string>();

        // Process each classification pattern
        for (const { pattern, type } of this.classificationPatterns) {
                const matches = rawText.match(pattern);
                
                if (matches) {
                    for (const match of matches) {
                        const amount = this.extractAmountFromMatch(match);
                        if (amount > 0 && !this.isTokenAlreadyUsed(amount, usedTokens, rawTokens)) {
                            classifiedAmounts.push({
                                type,
                                value: amount
                            });
                            this.markTokenAsUsed(amount, usedTokens, rawTokens);
                        }
                    }
                }
            }

            // Handle remaining unclassified tokens
            const remainingAmounts = this.classifyRemainingTokens(rawText, rawTokens, usedTokens);
            classifiedAmounts.push(...remainingAmounts);

            // Calculate confidence based on classification success rate
            const confidence = this.calculateClassificationConfidence(rawTokens, classifiedAmounts);

            // Determine status
            const status = this.determineStatus(classifiedAmounts, confidence);

            return {
                amounts: classifiedAmounts,
                classificationConfidence: confidence,
                rawText,
                rawTokens,
                currencyHint: currencyHint || 'INR',
                status,
                reason: status !== 'ok' ? this.getStatusReason(status) : undefined
            };
        } catch (error) {
            return {
                amounts: [],
                classificationConfidence: 0,
                rawText,
                rawTokens,
                currencyHint: currencyHint || 'INR',
                status: 'document_too_noisy',
                reason: `Classification failed: ${error instanceof Error ? error.message : 'Unknown error'}`
            };
        }
    }

    /**
     * Extracts numeric amount from a matched text pattern.
     * @param match The matched text.
     * @returns Extracted numeric amount.
     */
    private extractAmountFromMatch(match: string): number {
        // Extract numeric part from the match
        const numericMatch = match.match(/[\d,]+\.?\d*/);
        if (!numericMatch || !numericMatch[0]) {
            return 0;
        }

        // Clean and parse the number
        const cleanedNumber = numericMatch[0].replace(/,/g, '');
        const amount = parseFloat(cleanedNumber);
        
        return isNaN(amount) ? 0 : amount;
    }

    /**
     * Checks if a token has already been used in classification.
     * @param amount The amount to check.
     * @param usedTokens Set of used token indices.
     * @param rawTokens Array of raw tokens.
     * @returns True if token is already used.
     */
    private isTokenAlreadyUsed(amount: number, usedTokens: Set<string>, rawTokens: string[]): boolean {
        for (let i = 0; i < rawTokens.length; i++) {
            if (usedTokens.has(i.toString())) {
                const token = rawTokens[i];
                if (!token) continue;
                
                const tokenAmount = this.extractAmountFromMatch(token);
                if (Math.abs(tokenAmount - amount) < 0.01) {
                    return true;
                }
            }
        }
        return false;
    }

    /**
     * Marks a token as used.
     * @param amount The amount that was classified.
     * @param usedTokens Set of used token indices.
     * @param rawTokens Array of raw tokens.
     */
    private markTokenAsUsed(amount: number, usedTokens: Set<string>, rawTokens: string[]): void {
        for (let i = 0; i < rawTokens.length; i++) {
            const token = rawTokens[i];
            if (!token) continue;
            
            const tokenAmount = this.extractAmountFromMatch(token);
            if (Math.abs(tokenAmount - amount) < 0.01) {
                usedTokens.add(i.toString());
                break;
            }
        }
    }

    /**
     * Classifies remaining unclassified tokens using heuristics.
     * @param rawText The raw text.
     * @param rawTokens Array of raw tokens.
     * @param usedTokens Set of used token indices.
     * @returns Array of classified amounts for remaining tokens.
     */
    private classifyRemainingTokens(
        rawText: string, 
        rawTokens: string[], 
        usedTokens: Set<string>
    ): ClassifiedAmount[] {
        const remainingAmounts: ClassifiedAmount[] = [];

        for (let i = 0; i < rawTokens.length; i++) {
            if (!usedTokens.has(i.toString())) {
                const token = rawTokens[i];
                if (!token) continue;
                
                const amount = this.extractAmountFromMatch(token);
                if (amount > 0) {
                    // Use heuristics to classify remaining amounts
                    const type = this.classifyByHeuristics(rawText, token, amount);
                    remainingAmounts.push({
                        type,
                        value: amount
                    });
                }
            }
        }

        return remainingAmounts;
    }

    /**
     * Uses heuristics to classify an unclassified amount.
     * @param rawText The raw text.
     * @param token The token to classify.
     * @param amount The numeric amount.
     * @returns Classified type.
     */
    private classifyByHeuristics(rawText: string, token: string, amount: number): string {
        // Find the position of the token in the text
        const tokenIndex = rawText.indexOf(token);
        
        // Get context around the token
        const contextStart = Math.max(0, tokenIndex - 50);
        const contextEnd = Math.min(rawText.length, tokenIndex + token.length + 50);
        const context = rawText.substring(contextStart, contextEnd).toLowerCase();

        // Heuristic rules
        if (context.includes('total') || context.includes('bill')) {
            return 'total_bill';
        }
        if (context.includes('paid') || context.includes('payment')) {
            return 'paid';
        }
        if (context.includes('due') || context.includes('balance')) {
            return 'due';
        }
        if (context.includes('discount') || context.includes('off')) {
            return 'discount';
        }
        if (context.includes('tax') || context.includes('gst')) {
            return 'tax';
        }

        // Default classification based on amount size and position
        if (amount > 1000) {
            return 'total_bill';
        } else if (amount < 100) {
            return 'discount';
        } else {
            return 'subtotal';
        }
    }

    /**
     * Calculates confidence score for classification.
     * @param rawTokens Original raw tokens.
     * @param classifiedAmounts Successfully classified amounts.
     * @returns Classification confidence score.
     */
    private calculateClassificationConfidence(rawTokens: string[], classifiedAmounts: ClassifiedAmount[]): number {
        if (rawTokens.length === 0) {
            return 0;
        }

        // Base confidence from successful classification rate
        const classificationRate = classifiedAmounts.length / rawTokens.length;
        
        // Boost confidence if we have high-priority classifications
        const hasHighPriorityTypes = classifiedAmounts.some(amount => 
            ['total_bill', 'paid', 'due'].includes(amount.type)
        );
        
        let confidence = classificationRate;
        if (hasHighPriorityTypes) {
            confidence += 0.2;
        }

        return Math.min(confidence, 1.0);
    }

    /**
     * Determines the status based on classified amounts and confidence.
     * @param classifiedAmounts The classified amounts.
     * @param confidence The confidence score.
     * @returns Status string.
     */
    private determineStatus(classifiedAmounts: ClassifiedAmount[], confidence: number): 'ok' | 'no_amounts_found' | 'document_too_noisy' {
        if (classifiedAmounts.length === 0) {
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
                return 'No amounts could be classified from the context';
            case 'document_too_noisy':
                return 'Classification confidence too low due to unclear context';
            default:
                return '';
        }
    }
}
