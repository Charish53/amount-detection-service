/**
 * Represents the output structure after the initial OCR and text extraction phase (Step 1).
 */
export interface RawExtractionResult {
    rawText: string;
    rawTokens: string[];
    currencyHint: string;
    confidence: number;
    status: 'ok' | 'no_amounts_found' | 'document_too_noisy';
    reason?: string | undefined;
}
//# sourceMappingURL=RawExtractionResult.d.ts.map