/**
 * Represents the standardized JSON output when a guardrail condition is met,
 * indicating that amounts could not be reliably extracted.
 */
export interface GuardrailResult {
    status: 'no_amounts_found';
    reason: string;
}
//# sourceMappingURL=GuardrailResult.d.ts.map