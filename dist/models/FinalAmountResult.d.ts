/**
 * Represents a single labeled amount with its value and the source text from which it was derived.
 */
export interface LabeledAmount {
    type: string;
    value: number;
    source: string;
}
/**
 * Represents the final structured JSON output of the amount detection service (Step 4).
 * This includes the detected currency, labeled amounts, and the overall status.
 */
export interface FinalAmountResult {
    currency: string;
    amounts: LabeledAmount[];
    status: 'ok' | 'no_amounts_found' | 'document_too_noisy';
    reason?: string | undefined;
    overallConfidence?: number;
}
//# sourceMappingURL=FinalAmountResult.d.ts.map