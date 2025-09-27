import { IGuardrail } from '../interfaces/IGuardrail';
import { GuardrailResult } from '../models/GuardrailResult';

/**
 * Simple guardrail implementation that triggers based on confidence thresholds.
 */
export class SimpleGuardrail implements IGuardrail {
    private readonly minConfidenceThreshold: number;

    constructor(minConfidenceThreshold: number = 0.2) {
        this.minConfidenceThreshold = minConfidenceThreshold;
    }

    /**
     * Evaluates whether a guardrail condition has been met.
     * @param confidence The confidence level of the current processing step.
     * @param status A descriptive status string indicating the current state.
     * @returns True if the guardrail condition is met, false otherwise.
     */
    isGuardrailTriggered(confidence: number, status?: string): boolean {
        // Trigger if confidence is below threshold
        if (confidence < this.minConfidenceThreshold) {
            return true;
        }

        // Trigger if status indicates failure
        if (status === 'no_amounts_found' || status === 'document_too_noisy') {
            return true;
        }

        return false;
    }

    /**
     * Creates a standardized guardrail result object when a condition is met.
     * @param reason A specific reason for triggering the guardrail.
     * @returns A GuardrailResult object.
     */
    createGuardrailResult(reason: string): GuardrailResult {
        return {
            status: 'no_amounts_found',
            reason: `Guardrail triggered: ${reason}`
        };
    }
}
