import { ClassificationResult } from '../models/ClassificationResult';
/**
 * Defines the contract for a context classification strategy.
 * Different implementations can provide various ways to classify
 * raw numeric tokens based on their surrounding text context.
 */
export interface IContextStrategy {
    /**
     * Classifies raw numeric tokens into meaningful types (e.g., total_bill, paid, due).
     * @param rawText The full raw text extracted from the document.
     * @param rawTokens The array of raw numeric tokens found.
     * @param currencyHint An optional hint about the currency.
     * @returns A Promise resolving to a ClassificationResult containing labeled amounts and confidence.
     */
    classify(rawText: string, rawTokens: string[], currencyHint?: string): Promise<ClassificationResult>;
}
//# sourceMappingURL=IContextStrategy.d.ts.map