import { IContextStrategy } from '../interfaces/IContextStrategy';
import { ClassificationResult } from '../models/ClassificationResult';
import { ClassifiedAmount } from '../models/ClassificationResult';

/**
 * Regex-based context classification strategy.
 * Uses pattern matching to classify numeric amounts based on their surrounding text context.
 */
export class RegexContextStrategy implements IContextStrategy {
    private readonly classificationPatterns = [
        // HIGH PRIORITY: Currency symbol patterns - prioritize amounts with clear currency symbols
        {
            pattern: /(?:INR|Rs\.?|₹)\s*[\d,]+\.?\d*/gi,
            type: 'amount_with_currency',
            priority: 0.5 // Highest priority for currency symbols
        },
        {
            pattern: /\$\s*[\d,]+\.?\d*/gi,
            type: 'amount_with_currency',
            priority: 0.6
        },
        {
            pattern: /€\s*[\d,]+\.?\d*/gi,
            type: 'amount_with_currency',
            priority: 0.7
        },
        {
            pattern: /£\s*[\d,]+\.?\d*/gi,
            type: 'amount_with_currency',
            priority: 0.8
        },
        
        // Paid amount patterns - HIGHEST priority for received/collected
        {
            pattern: /(?:received\s*:?|collected\s*:?|payment\s*:?|paid\s*by\s*:?|by\s*cash\s*:?|cash\s*payment\s*:?)\s*:?\s*(?:INR|Rs\.?|\$|₹|€|£)?\s*[\d,]+\.?\d*/gi,
            type: 'paid',
            priority: 1
        },
        // Total amount patterns - enhanced with more currency symbols
        {
            pattern: /(?:total\s*amount|total\s*billed|total\s*:?|bill\s*:?|grand\s+total\s*:?|final\s+amount\s*:?|amount\s*billed\s*:?|billed\s*:?)\s*:?\s*(?:INR|Rs\.?|\$|₹|€|£)?\s*[\d,]+\.?\d*/gi,
            type: 'total_bill',
            priority: 2
        },
        // Due amount patterns - ENHANCED for balances and outstanding amounts
        {
            pattern: /(?:due\s*amount\s*:?|amount\s*due\s*:?|balance\s*due\s*:?|due\s*:?|balance\s*:?|outstanding\s*balance\s*:?|outstanding\s*amount\s*:?|outstanding\s*:?|remaining\s*balance\s*:?|remaining\s*amount\s*:?|remaining\s*:?|pending\s*amount\s*:?|pending\s*:?|payable\s*amount\s*:?|amount\s*payable\s*:?|payable\s*:?|unpaid\s*amount\s*:?|unpaid\s*:?|balance\s*outstanding\s*:?)\s*:?\s*(?:INR|Rs\.?|\$|₹|€|£)?\s*[\d,]+\.?\d*/gi,
            type: 'due',
            priority: 3
        },
        // Insurance patterns - enhanced
        {
            pattern: /(?:insurance\s*:?|coverage\s*:?|insured\s*:?)\s*:?\s*(?:INR|Rs\.?|\$|₹|€|£)?\s*[\d,]+\.?\d*/gi,
            type: 'insurance',
            priority: 4
        },
        // Discount patterns - enhanced
        {
            pattern: /(?:discount\s*:?|deduction\s*:?|rebate\s*:?|off\s*:?)\s*:?\s*(?:INR|Rs\.?|\$|₹|€|£)?\s*[\d,]+\.?\d*(?:\s*%)?/gi,
            type: 'discount',
            priority: 5
        },
        // Tax patterns - enhanced
        {
            pattern: /(?:tax\s*:?|gst\s*:?|vat\s*:?|service\s+tax\s*:?)\s*:?\s*(?:INR|Rs\.?|\$|₹|€|£)?\s*[\d,]+\.?\d*/gi,
            type: 'tax',
            priority: 6
        },
        // Subtotal patterns - enhanced
        {
            pattern: /(?:subtotal\s*:?|sub\s+total\s*:?|base\s+amount\s*:?)\s*:?\s*(?:INR|Rs\.?|\$|₹|€|£)?\s*[\d,]+\.?\d*/gi,
            type: 'subtotal',
            priority: 7
        },
        // Copay patterns
        {
            pattern: /(?:copay\s*:?|co\s*pay\s*:?|co\s*payment\s*:?)\s*:?\s*(?:INR|Rs\.?|\$|₹|€|£)?\s*[\d,]+\.?\d*/gi,
            type: 'copay',
            priority: 8
        },
        // Deductible patterns
        {
            pattern: /(?:deductible\s*:?|deductible\s*amount\s*:?)\s*:?\s*(?:INR|Rs\.?|\$|₹|€|£)?\s*[\d,]+\.?\d*/gi,
            type: 'deductible',
            priority: 9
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

        // Sort patterns by priority (lower number = higher priority)
        const sortedPatterns = this.classificationPatterns.sort((a, b) => a.priority - b.priority);
        
        // Process each classification pattern in priority order
        for (const { pattern, type } of sortedPatterns) {
                const matches = rawText.match(pattern);
                
                if (matches) {
                    for (const match of matches) {
                        const amount = this.extractAmountFromMatch(match);
                        if (amount > 0 && !this.isTokenAlreadyUsed(amount, usedTokens, rawTokens)) {
                            // For currency-specific matches, determine the actual context
                            let finalType = type;
                            if (type === 'amount_with_currency') {
                                finalType = this.classifyAmountWithCurrencyByContext(rawText, match, amount);
                            }
                            
                            classifiedAmounts.push({
                                type: finalType,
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
                confidence: confidence,
                rawText,
                rawTokens,
                currencyHint: currencyHint || 'INR',
                status,
                reason: status !== 'ok' ? this.getStatusReason(status) : undefined
            };
        } catch (error) {
            return {
                amounts: [],
                confidence: 0,
                rawText,
                rawTokens,
                currencyHint: currencyHint || 'INR',
                status: 'document_too_noisy',
                reason: `Classification failed: ${error instanceof Error ? error.message : 'Unknown error'}`
            };
        }
    }

    /**
     * Classifies amounts that have currency symbols by their context
     * @param rawText The full text
     * @param match The matched currency amount
     * @param amount The numeric amount
     * @returns The classified type
     */
    private classifyAmountWithCurrencyByContext(rawText: string, match: string, amount: number): string {
        // Find the position of the match in the text
        const matchIndex = rawText.indexOf(match);
        
        // Get context around the currency amount (100 characters before and after)
        const contextStart = Math.max(0, matchIndex - 100);
        const contextEnd = Math.min(rawText.length, matchIndex + match.length + 100);
        const context = rawText.substring(contextStart, contextEnd).toLowerCase();
        
        // More precise context-based classification for currency amounts
        const contextPatterns = [
            // PAID patterns - very specific for payments
            { pattern: /(?:received|collected|by\s*cash|cash\s*payment|payment|paid\s*by)/i, type: 'paid' },
            
            // TOTAL patterns - for bill totals
            { pattern: /(?:total\s*billed|total\s*amount|total\s*bill|grand\s*total|final\s*amount|amount\s*billed|bill\s*amount)/i, type: 'total_bill' },
            
            // DUE patterns - for outstanding amounts (enhanced)
            { pattern: /(?:due\s*amount|amount\s*due|balance\s*due|due|balance|outstanding\s*balance|outstanding\s*amount|outstanding|remaining\s*balance|remaining\s*amount|remaining|pending\s*amount|pending|payable\s*amount|amount\s*payable|payable|unpaid\s*amount|unpaid|balance\s*outstanding)/i, type: 'due' },
            
            // Other specific patterns
            { pattern: /(?:insurance|coverage|insured)/i, type: 'insurance' },
            { pattern: /(?:discount|deduction|rebate|off)/i, type: 'discount' },
            { pattern: /(?:tax|gst|vat|service\s*tax)/i, type: 'tax' },
            { pattern: /(?:subtotal|sub\s*total|base\s*amount)/i, type: 'subtotal' },
            { pattern: /(?:copay|co\s*pay|co\s*payment)/i, type: 'copay' },
            { pattern: /(?:deductible|deductible\s*amount)/i, type: 'deductible' }
        ];
        
        for (const { pattern, type } of contextPatterns) {
            if (pattern.test(context)) {
                return type;
            }
        }
        
        // If no specific context found, use amount-based heuristics
        if (amount >= 1000) {
            return 'total_bill';
        } else if (amount >= 100 && amount < 1000) {
            return 'other';
        } else {
            return 'discount';
        }
    }

    /**
     * Extracts numeric amount from a matched text pattern.
     * @param match The matched text.
     * @returns Extracted numeric amount.
     */
    private extractAmountFromMatch(match: string): number {
        // Extract numeric part from the match, handling various currency symbols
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

        // More specific heuristic rules with better context matching
        if (context.includes('total') && (context.includes('amount') || context.includes('bill') || context.includes(':'))) {
            return 'total_bill';
        }
        if (context.includes('paid') && (context.includes('amount') || context.includes(':'))) {
            return 'paid';
        }
        if ((context.includes('due') || context.includes('balance') || context.includes('outstanding') || context.includes('payable') || context.includes('unpaid') || context.includes('pending')) && (context.includes('amount') || context.includes('balance') || context.includes(':'))) {
            return 'due';
        }
        if (context.includes('insurance') && (context.includes('amount') || context.includes(':'))) {
            return 'insurance';
        }
        if (context.includes('discount') && (context.includes('amount') || context.includes('%') || context.includes(':'))) {
            return 'discount';
        }
        if (context.includes('tax') || context.includes('gst') || context.includes('vat')) {
            return 'tax';
        }
        if (context.includes('subtotal') || context.includes('sub total')) {
            return 'subtotal';
        }

        // Better default classification based on amount size and position
        // Look at the line containing the amount
        const lines = rawText.split('\n');
        const containingLine = lines.find(line => line.includes(token)) || '';
        const lineContext = containingLine.toLowerCase();

        if (lineContext.includes('total') || lineContext.includes('bill')) {
            return 'total_bill';
        }
        if (lineContext.includes('paid') || lineContext.includes('payment')) {
            return 'paid';
        }
        if (lineContext.includes('due') || lineContext.includes('balance') || lineContext.includes('outstanding') || lineContext.includes('payable') || lineContext.includes('unpaid') || lineContext.includes('pending')) {
            return 'due';
        }
        if (lineContext.includes('insurance') || lineContext.includes('coverage')) {
            return 'insurance';
        }
        if (lineContext.includes('discount') || lineContext.includes('off')) {
            return 'discount';
        }

        // Final fallback based on amount characteristics
        if (amount > 1000) {
            return 'total_bill';
        } else if (amount < 100) {
            return 'discount';
        } else {
            return 'other';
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
