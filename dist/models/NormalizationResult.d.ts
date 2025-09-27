/**
 * Represents the output structure after the normalization phase (Step 2).
 * Contains the extracted amounts converted to numbers and a confidence score.
 */
export interface NormalizationResult {
    normalizedAmounts: number[];
    normalizationConfidence: number;
    rawText: string;
    rawTokens: string[];
    currencyHint: string;
    status: 'ok' | 'no_amounts_found' | 'document_too_noisy';
    reason?: string | undefined;
}
//# sourceMappingURL=NormalizationResult.d.ts.map