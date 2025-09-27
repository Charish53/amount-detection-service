/**
 * Represents the standardized JSON output when a guardrail condition is met,
 * indicating that amounts could not be reliably extracted.
 */
export interface GuardrailResult {
    status: 'no_amounts_found'; // Always 'no_amounts_found' for guardrail exit.
    reason: string;             // A descriptive reason for why the guardrail was triggered.
}
