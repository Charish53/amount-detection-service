"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FinalOutputFormatter = void 0;
/**
 * Processor responsible for Step 4: Final output formatting.
 * Creates the final structured JSON output with labeled amounts and provenance.
 */
class FinalOutputFormatter {
    /**
     * Processes classified amounts and creates the final structured output.
     * @param input The classification result to process.
     * @returns A Promise resolving to FinalAmountResult or GuardrailResult.
     */
    async process(input) {
        try {
            // If input status is not ok, pass it through
            if (input.status !== 'ok') {
                const result = {
                    currency: input.currencyHint,
                    amounts: [],
                    status: input.status,
                    reason: input.reason
                };
                if (this.nextProcessor) {
                    return await this.nextProcessor.process(result);
                }
                return result;
            }
            // Create labeled amounts with provenance
            const labeledAmounts = this.createLabeledAmounts(input);
            // Calculate overall confidence
            const overallConfidence = this.calculateOverallConfidence(input);
            const result = {
                currency: input.currencyHint,
                amounts: labeledAmounts,
                status: input.status,
                reason: input.reason,
                overallConfidence
            };
            // Check if guardrail should be triggered
            if (this.shouldTriggerGuardrail(overallConfidence, labeledAmounts.length)) {
                return {
                    status: 'no_amounts_found',
                    reason: `Insufficient labeled amounts: ${labeledAmounts.length}`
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
                reason: `Final formatting failed: ${error instanceof Error ? error.message : 'Unknown error'}`
            };
        }
    }
    /**
     * Creates labeled amounts with provenance information.
     * @param input The classification result.
     * @returns Array of labeled amounts.
     */
    createLabeledAmounts(input) {
        const labeledAmounts = [];
        for (const classifiedAmount of input.amounts) {
            // Find the corresponding raw token for provenance
            const sourceToken = this.findSourceToken(classifiedAmount.value, input.rawTokens);
            labeledAmounts.push({
                type: classifiedAmount.type,
                value: classifiedAmount.value,
                source: `text: '${sourceToken}'`
            });
        }
        return labeledAmounts;
    }
    /**
     * Finds the source token for a given value.
     * @param value The numeric value to find.
     * @param rawTokens The array of raw tokens.
     * @returns The source token string.
     */
    findSourceToken(value, rawTokens) {
        // Try to find exact match first
        for (const token of rawTokens) {
            const cleanedToken = this.cleanTokenForComparison(token);
            const tokenValue = parseFloat(cleanedToken);
            if (!isNaN(tokenValue) && Math.abs(tokenValue - value) < 0.01) {
                return token;
            }
        }
        // If no exact match, return a generic source
        return `${value}`;
    }
    /**
     * Cleans a token for comparison purposes.
     * @param token The raw token to clean.
     * @returns Cleaned token string.
     */
    cleanTokenForComparison(token) {
        return token.replace(/[$₹€£]|INR|USD|EUR|GBP|Rs\.?/gi, '').replace(/,/g, '').trim();
    }
    /**
     * Calculates overall confidence for the entire process.
     * @param input The classification result.
     * @returns Overall confidence score.
     */
    calculateOverallConfidence(input) {
        // Simple average of classification confidence
        // In a more sophisticated implementation, this could weight different steps differently
        return input.classificationConfidence;
    }
    /**
     * Determines if guardrail should be triggered.
     * @param confidence The overall confidence score.
     * @param amountCount The number of labeled amounts.
     * @returns True if guardrail should be triggered.
     */
    shouldTriggerGuardrail(confidence, amountCount) {
        return confidence < 0.2 || amountCount === 0;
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
exports.FinalOutputFormatter = FinalOutputFormatter;
//# sourceMappingURL=FinalOutputFormatter.js.map