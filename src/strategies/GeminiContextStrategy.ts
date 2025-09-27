import { IContextStrategy } from '../interfaces/IContextStrategy';
import { ClassificationResult } from '../models/ClassificationResult';
import { GeminiService } from '../services/GeminiService';

/**
 * Gemini-powered context classification strategy that uses Google Gemini to intelligently
 * classify monetary amounts based on their context in the document.
 */
export class GeminiContextStrategy implements IContextStrategy {
    private geminiService: GeminiService;

    constructor(geminiService: GeminiService) {
        this.geminiService = geminiService;
    }

    /**
     * Classifies raw tokens using Gemini-powered context analysis
     * @param rawText The full raw text extracted from the document
     * @param rawTokens Array of raw numeric tokens found
     * @param currencyHint Optional hint about the currency
     * @returns ClassificationResult containing labeled amounts and confidence
     */
    async classify(rawText: string, rawTokens: string[], currencyHint?: string): Promise<ClassificationResult> {
        try {
            // Convert string tokens to numbers
            const amounts = rawTokens
                .map(token => parseFloat(token.replace(/[₹$€£¥₽₩₪₦₨₫₡₱₴₸₼₾₿,]/g, '')))
                .filter(amount => !isNaN(amount) && isFinite(amount));

            if (amounts.length === 0) {
                return {
                    amounts: [],
                    confidence: 0,
                    rawText,
                    rawTokens,
                    currencyHint: currencyHint || 'USD',
                    status: 'no_amounts_found'
                };
            }

            // Use Gemini to classify amounts by context
            console.log('🔍 Calling Gemini for context classification...');
            const classifications = await this.geminiService.classifyAmountContext(rawText, amounts);
            console.log('✅ Gemini classification result:', classifications);
            
            // Check if Gemini returned all "other" classifications (likely a fallback)
            const allOther = classifications.every(c => c.context === 'other');
            if (allOther && classifications.length > 0) {
                console.log('⚠️ Gemini returned all "other" classifications, using regex fallback');
                return this.fallbackClassification(rawText, rawTokens, currencyHint);
            }
            
            // Convert to ClassificationResult format
            const classifiedAmounts = classifications.map(classification => ({
                type: this.mapContextType(classification.context),
                value: classification.amount
            }));

            return {
                amounts: classifiedAmounts,
                confidence: this.calculateOverallConfidence(classifications),
                rawText,
                rawTokens,
                currencyHint: currencyHint || 'USD',
                status: 'ok'
            };

        } catch (error) {
            console.warn('Gemini context classification failed, using fallback:', error);
            return this.fallbackClassification(rawText, rawTokens, currencyHint);
        }
    }

    /**
     * Maps Gemini context types to our internal context types
     * @param geminiContext The context returned by Gemini
     * @returns Mapped context type
     */
    private mapContextType(geminiContext: string): string {
        const contextMap: { [key: string]: string } = {
            'total_bill': 'total_bill',
            'paid': 'paid',
            'due': 'due',
            'discount': 'discount',
            'tax': 'tax',
            'subtotal': 'subtotal',
            'insurance': 'insurance',
            'copay': 'copay',
            'deductible': 'deductible',
            'other': 'other'
        };

        return contextMap[geminiContext.toLowerCase()] || 'other';
    }

    /**
     * Calculates overall confidence from individual classifications
     * @param classifications Array of classifications
     * @returns Overall confidence score
     */
    private calculateOverallConfidence(classifications: Array<{amount: number, context: string, confidence: number}>): number {
        if (classifications.length === 0) return 0;
        
        const totalConfidence = classifications.reduce((sum, c) => sum + c.confidence, 0);
        return totalConfidence / classifications.length;
    }

    /**
     * Basic regex-based classification as fallback
     * @param text The document text
     * @param amount The amount to classify
     * @returns Context type
     */
    private classifyByRegex(text: string, amount: number): string {
        const context = text.toLowerCase();
        const amountStr = amount.toString();

        // Find the position of the amount in the text
        const amountIndex = context.indexOf(amountStr);
        if (amountIndex === -1) return 'other';

        // Extract context around the amount (50 characters before and after)
        const contextStart = Math.max(0, amountIndex - 50);
        const contextEnd = Math.min(context.length, amountIndex + amountStr.length + 50);
        const surroundingContext = context.substring(contextStart, contextEnd);

        // Look for context patterns around the specific amount
        const patterns = [
            { pattern: /total.*amount.*due|total.*bill|grand.*total/i, type: 'total_bill' },
            { pattern: /amount.*paid|paid.*amount|payment.*received|paid:/i, type: 'paid' },
            { pattern: /due.*amount|amount.*due|balance.*due|outstanding.*balance|remaining.*balance|due:/i, type: 'due' },
            { pattern: /discount|discount.*amount|discount.*off/i, type: 'discount' },
            { pattern: /tax.*amount|amount.*tax|vat|gst|tax.*rate/i, type: 'tax' },
            { pattern: /subtotal|sub.*total|before.*tax/i, type: 'subtotal' },
            { pattern: /insurance.*coverage|coverage.*amount|insurance.*amount/i, type: 'insurance' },
            { pattern: /copay|co.*pay|co.*payment/i, type: 'copay' },
            { pattern: /deductible|deductible.*amount/i, type: 'deductible' }
        ];

        for (const { pattern, type } of patterns) {
            if (pattern.test(surroundingContext)) {
                return type;
            }
        }

        // If no specific pattern found, try to infer from position and common patterns
        if (surroundingContext.includes('total') || surroundingContext.includes('bill')) {
            return 'total_bill';
        }
        if (surroundingContext.includes('paid') || surroundingContext.includes('payment')) {
            return 'paid';
        }
        if (surroundingContext.includes('due') || surroundingContext.includes('balance')) {
            return 'due';
        }

        return 'other';
    }

    /**
     * Fallback classification using regex patterns when Gemini fails
     * @param rawText The document text
     * @param rawTokens Array of tokens
     * @param currencyHint Currency hint
     * @returns Basic classification result
     */
    private fallbackClassification(rawText: string, rawTokens: string[], currencyHint?: string): ClassificationResult {
        const amounts = rawTokens
            .map(token => parseFloat(token.replace(/[₹$€£¥₽₩₪₦₨₫₡₱₴₸₼₾₿,]/g, '')))
            .filter(amount => !isNaN(amount) && isFinite(amount));

        const classifiedAmounts = amounts.map(amount => ({
            type: this.classifyByRegex(rawText, amount),
            value: amount
        }));

        return {
            amounts: classifiedAmounts,
            confidence: 0.8, // Higher confidence for regex fallback
            rawText,
            rawTokens,
            currencyHint: currencyHint || 'USD',
            status: 'ok'
        };
    }
}
