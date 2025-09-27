/**
 * Represents the output structure after the initial OCR and text extraction phase (Step 1).
 */
export interface RawExtractionResult {
    rawText: string;              // The full raw text obtained from OCR or direct input
    rawTokens: string[];          // Array of raw numeric tokens extracted
    currencyHint: string;         // Hint about the currency (e.g., "INR", "Rs")
    confidence: number;           // Confidence score for the extraction step (0.0 to 1.0)
    status: 'ok' | 'no_amounts_found' | 'document_too_noisy'; // Status of this step
    reason?: string | undefined;   // Additional reason if status is not 'ok'
}
