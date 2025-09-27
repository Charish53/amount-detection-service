import { IAmountProcessor } from '../interfaces/IAmountProcessor';
import { NormalizationResult } from '../models/NormalizationResult';
import { ClassificationResult } from '../models/ClassificationResult';
import { GuardrailResult } from '../models/GuardrailResult';
import { IContextStrategy } from '../interfaces/IContextStrategy';

/**
 * Processor responsible for Step 3: Context classification.
 * Uses surrounding text to label amounts.
 * 
 * Expected Output (JSON):
 * {
 *   "amounts": [
 *     {"type":"total_bill","value":1200},
 *     {"type":"paid","value":1000},
 *     {"type":"due","value":200}
 *   ],
 *   "confidence": 0.80
 * }
 */
export class ContextClassifierProcessor implements IAmountProcessor<NormalizationResult, ClassificationResult> {
    private nextProcessor?: IAmountProcessor<any, any>;
    private contextStrategy: IContextStrategy;

    constructor(contextStrategy: IContextStrategy) {
        this.contextStrategy = contextStrategy;
    }

    /**
     * Processes normalized amounts and classifies them by context.
     * @param input The normalization result to process.
     * @returns A Promise resolving to ClassificationResult or GuardrailResult.
     */
    async process(input: NormalizationResult): Promise<ClassificationResult | GuardrailResult> {
        try {
            // If input status is not ok, pass it through
            if (input.status !== 'ok') {
                const result: ClassificationResult = {
                    amounts: [],
                    confidence: 0,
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

            // Use the context strategy to classify amounts
            const classificationResult = await this.contextStrategy.classify(
                input.rawText,
                input.rawTokens,
                input.currencyHint
            );

            // Enhance the result with data from previous steps
            const result: ClassificationResult = {
                ...classificationResult,
                rawText: input.rawText,
                rawTokens: input.rawTokens,
                currencyHint: input.currencyHint
            };

            // Check if guardrail should be triggered
            if (this.shouldTriggerGuardrail(result.confidence, result.status)) {
                return {
                    status: 'no_amounts_found',
                    reason: `Low confidence classification: ${result.confidence.toFixed(2)}`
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
                reason: `Classification failed: ${error instanceof Error ? error.message : 'Unknown error'}`
            };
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
