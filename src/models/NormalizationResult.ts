/**
 * Represents the output structure after the normalization phase (Step 2).
 * Contains the extracted amounts converted to numbers and a confidence score.
 */
export interface NormalizationResult {
    normalizedAmounts: number[];      // Array of normalized numeric amounts
    normalizationConfidence: number;  // Confidence score for the normalization step (0.0 to 1.0)
    rawText: string;                  // The original raw text passed from previous step
    rawTokens: string[];              // The original raw tokens passed from previous step
    currencyHint: string;             // The currency hint passed from previous step
    status: 'ok' | 'no_amounts_found' | 'document_too_noisy'; // Status of this step
    reason?: string | undefined;       // Additional reason if status is not 'ok'
}
