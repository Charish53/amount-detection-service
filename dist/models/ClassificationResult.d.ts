/**
 * Represents a single classified amount with its type and value.
 */
export interface ClassifiedAmount {
    type: string;
    value: number;
}
/**
 * Represents the output structure after the classification by context phase (Step 3).
 */
export interface ClassificationResult {
    amounts: ClassifiedAmount[];
    classificationConfidence: number;
    rawText: string;
    rawTokens: string[];
    currencyHint: string;
    status: 'ok' | 'no_amounts_found' | 'document_too_noisy';
    reason?: string | undefined;
}
//# sourceMappingURL=ClassificationResult.d.ts.map