"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContextClassifierProcessor = void 0;
/**
 * Processor responsible for Step 3: Context classification.
 * Uses strategy pattern to classify normalized amounts based on their context.
 */
class ContextClassifierProcessor {
    constructor(contextStrategy) {
        this.contextStrategy = contextStrategy;
    }
    /**
     * Processes normalized amounts and classifies them by context.
     * @param input The normalization result to process.
     * @returns A Promise resolving to ClassificationResult or GuardrailResult.
     */
    async process(input) {
        try {
            // If input status is not ok, pass it through
            if (input.status !== 'ok') {
                const result = {
                    amounts: [],
                    classificationConfidence: 0,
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
            const classificationResult = await this.contextStrategy.classify(input.rawText, input.rawTokens, input.currencyHint);
            // Enhance the result with data from previous steps
            const result = {
                ...classificationResult,
                rawText: input.rawText,
                rawTokens: input.rawTokens,
                currencyHint: input.currencyHint
            };
            // Check if guardrail should be triggered
            if (this.shouldTriggerGuardrail(result.classificationConfidence, result.status)) {
                return {
                    status: 'no_amounts_found',
                    reason: `Low confidence classification: ${result.classificationConfidence.toFixed(2)}`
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
exports.ContextClassifierProcessor = ContextClassifierProcessor;
//# sourceMappingURL=ContextClassifierProcessor.js.map