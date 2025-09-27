import { IAmountProcessor } from '../interfaces/IAmountProcessor';
import { ClassificationResult } from '../models/ClassificationResult';
import { FinalResult } from '../models/FinalResult';
import { GuardrailResult } from '../models/GuardrailResult';

/**
 * Processor responsible for Step 4: Final Output formatting.
 * Converts ClassificationResult to FinalResult with proper source attribution.
 */
export class FinalOutputProcessor implements IAmountProcessor<ClassificationResult, FinalResult> {
    private nextProcessor?: IAmountProcessor<any, any>;

    /**
     * Processes classified amounts and formats them into final output.
     * @param input The classification result to process.
     * @returns A Promise resolving to FinalResult or GuardrailResult.
     */
    async process(input: ClassificationResult): Promise<FinalResult | GuardrailResult> {
        try {
            // If input status is not ok, pass it through
            if (input.status !== 'ok') {
                const result: FinalResult = {
                    currency: input.currencyHint || 'USD',
                    amounts: [],
                    status: input.status,
                    overallConfidence: 0
                };
                
                if (input.reason) {
                    result.reason = input.reason;
                }
                
                return result;
            }

            // Convert classified amounts to final amounts with source attribution
            const finalAmounts = input.amounts.map(classifiedAmount => ({
                type: classifiedAmount.type,
                value: classifiedAmount.value,
                source: this.generateSource(classifiedAmount, input.rawText, input.rawTokens)
            }));

            return {
                currency: input.currencyHint || 'USD',
                amounts: finalAmounts,
                status: 'ok',
                overallConfidence: input.confidence
            };

        } catch (error) {
            return {
                currency: input.currencyHint || 'USD',
                amounts: [],
                status: 'error',
                overallConfidence: 0,
                reason: error instanceof Error ? error.message : 'Unknown error'
            };
        }
    }

    /**
     * Generates source attribution for an amount.
     * @param classifiedAmount The classified amount
     * @param rawText The original raw text
     * @param rawTokens The original raw tokens
     * @returns Source string
     */
    private generateSource(classifiedAmount: { type: string; value: number }, rawText: string, rawTokens: string[]): string {
        const amountStr = classifiedAmount.value.toString();
        
        // Try to find the amount in the raw text
        const amountPattern = new RegExp(`[₹$€£¥₽₩₪₦₨₫₡₱₴₸₼₾₿]?\\s*${amountStr.replace(/(\d)/g, '[$1]')}`, 'i');
        const match = rawText.match(amountPattern);
        
        if (match) {
            // Find context around the match
            const matchIndex = rawText.indexOf(match[0]);
            const contextStart = Math.max(0, matchIndex - 20);
            const contextEnd = Math.min(rawText.length, matchIndex + match[0].length + 20);
            const context = rawText.substring(contextStart, contextEnd).trim();
            
            return `text: '${context}'`;
        }
        
        // Fallback to token-based source
        const tokenMatch = rawTokens.find(token => token.includes(amountStr));
        if (tokenMatch) {
            return `text: '${tokenMatch}'`;
        }
        
        // Final fallback
        return `text: '${amountStr}'`;
    }

    setNext(next: IAmountProcessor<any, any>): IAmountProcessor<any, any> {
        this.nextProcessor = next;
        return next;
    }

    getNext(): IAmountProcessor<any, any> | undefined {
        return this.nextProcessor;
    }
}
