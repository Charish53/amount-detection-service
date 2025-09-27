"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GuardrailProcessor = void 0;
/**
 * Processor responsible for applying guardrail logic throughout the pipeline.
 * This processor can be inserted at any point in the chain to check for
 * guardrail conditions and halt processing if necessary.
 */
class GuardrailProcessor {
    constructor(guardrail) {
        this.guardrail = guardrail;
    }
    /**
     * Processes input and applies guardrail logic.
     * @param input The input to process.
     * @returns A Promise resolving to the input or a GuardrailResult.
     */
    async process(input) {
        try {
            // Extract confidence and status from input
            const confidence = this.extractConfidence(input);
            const status = this.extractStatus(input);
            // Check if guardrail should be triggered
            if (this.guardrail.isGuardrailTriggered(confidence, status)) {
                return this.guardrail.createGuardrailResult(`Guardrail triggered: confidence=${confidence.toFixed(2)}, status=${status}`);
            }
            // Pass to next processor if available
            if (this.nextProcessor) {
                return await this.nextProcessor.process(input);
            }
            return input;
        }
        catch (error) {
            return {
                status: 'no_amounts_found',
                reason: `Guardrail processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`
            };
        }
    }
    /**
     * Extracts confidence score from input.
     * @param input The input object.
     * @returns Confidence score.
     */
    extractConfidence(input) {
        // Try different possible confidence field names
        if (typeof input.confidence === 'number') {
            return input.confidence;
        }
        if (typeof input.normalizationConfidence === 'number') {
            return input.normalizationConfidence;
        }
        if (typeof input.classificationConfidence === 'number') {
            return input.classificationConfidence;
        }
        if (typeof input.overallConfidence === 'number') {
            return input.overallConfidence;
        }
        // Default confidence if none found
        return 0.5;
    }
    /**
     * Extracts status from input.
     * @param input The input object.
     * @returns Status string.
     */
    extractStatus(input) {
        return input.status || 'unknown';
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
exports.GuardrailProcessor = GuardrailProcessor;
//# sourceMappingURL=GuardrailProcessor.js.map