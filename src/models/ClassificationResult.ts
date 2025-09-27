/**
 * Represents a single classified amount with its type and value.
 */
export interface ClassifiedAmount {
    type: string; // e.g., "total_bill", "paid", "due", "discount"
    value: number;
}

/**
 * Represents the output structure after the classification by context phase (Step 3).
 */
export interface ClassificationResult {
    amounts: ClassifiedAmount[];    // Array of classified amounts
    classificationConfidence: number; // Confidence score for the classification step (0.0 to 1.0)
    rawText: string;                // The original raw text passed from previous step
    rawTokens: string[];            // The original raw tokens passed from previous step
    currencyHint: string;           // The currency hint passed from previous step
    status: 'ok' | 'no_amounts_found' | 'document_too_noisy'; // Status of this step
    reason?: string | undefined;     // Additional reason if status is not 'ok'
}
