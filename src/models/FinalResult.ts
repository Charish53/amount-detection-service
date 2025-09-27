/**
 * Represents a single final amount with its type, value, and source.
 */
export interface FinalAmount {
    type: string;     // e.g., "total_bill", "paid", "due", "discount"
    value: number;     // The numeric amount
    source: string;    // Source of the amount (e.g., "text: 'Total: INR 1200'", "ocr: 'Paid: 1000'")
}

/**
 * Represents the final output structure (Step 4).
 * Expected Output (JSON):
 * {
 *   "currency": "INR",
 *   "amounts": [
 *     {"type":"total_bill","value":1200,"source":"text: 'Total: INR 1200'"},
 *     {"type":"paid","value":1000,"source":"text: 'Paid: 1000'"},
 *     {"type":"due","value":200,"source":"text: 'Due: 200'"}
 *   ],
 *   "status":"ok"
 * }
 */
export interface FinalResult {
    currency: string;        // Detected currency (e.g., "INR", "USD", "EUR")
    amounts: FinalAmount[];  // Array of final amounts with source information
    status: 'ok' | 'no_amounts_found' | 'document_too_noisy' | 'error'; // Final status
    overallConfidence?: number; // Overall confidence score (0.0 to 1.0)
    reason?: string;         // Additional reason if status is not 'ok'
}
