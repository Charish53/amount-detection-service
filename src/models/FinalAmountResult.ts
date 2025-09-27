/**
 * Represents a single labeled amount with its value and the source text from which it was derived.
 */
export interface LabeledAmount {
    type: string; // e.g., "total_bill", "paid", "due"
    value: number;
    source: string; // e.g., "text: 'Total: INR 1200'"
}

/**
 * Represents the final structured JSON output of the amount detection service (Step 4).
 * This includes the detected currency, labeled amounts, and the overall status.
 */
export interface FinalAmountResult {
    currency: string;             // The detected or hinted currency.
    amounts: LabeledAmount[];     // Array of final labeled amounts with provenance.
    status: 'ok' | 'no_amounts_found' | 'document_too_noisy'; // Overall status of the processing.
    reason?: string | undefined;   // Optional reason if the status is not 'ok'.
    overallConfidence?: number;   // Optional, aggregated confidence score for the entire process.
}
