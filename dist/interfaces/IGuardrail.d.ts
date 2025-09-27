import { GuardrailResult } from '../models/GuardrailResult';
/**
 * Defines the contract for a guardrail mechanism within the processing pipeline.
 * Implementations of this interface will determine if a guardrail condition is met
 * based on the current processing state or confidence levels.
 */
export interface IGuardrail {
    /**
     * Evaluates whether a guardrail condition has been met.
     * @param confidence The confidence level of the current processing step.
     * @param status A descriptive status string indicating the current state.
     * @returns True if the guardrail condition is met, false otherwise.
     */
    isGuardrailTriggered(confidence: number, status?: string): boolean;
    /**
     * Creates a standardized guardrail result object when a condition is met.
     * @param reason A specific reason for triggering the guardrail.
     * @returns A GuardrailResult object.
     */
    createGuardrailResult(reason: string): GuardrailResult;
}
//# sourceMappingURL=IGuardrail.d.ts.map