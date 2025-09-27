import { IAmountProcessor } from '../interfaces/IAmountProcessor';
import { IDocument } from '../interfaces/IDocument';
import { IOcrEngine } from '../interfaces/IOcrEngine';
import { RawExtractionResult } from '../models/RawExtractionResult';
import { GuardrailResult } from '../models/GuardrailResult';
/**
 * Processor responsible for Step 1: OCR text extraction and initial token identification.
 * Extracts raw text from documents and identifies potential numeric tokens.
 */
export declare class OcrTextExtractionProcessor implements IAmountProcessor<IDocument, RawExtractionResult> {
    private nextProcessor?;
    private ocrEngine;
    constructor(ocrEngine: IOcrEngine);
    /**
     * Processes the input document through OCR and extracts raw tokens.
     * @param input The input document to process.
     * @returns A Promise resolving to RawExtractionResult or GuardrailResult.
     */
    process(input: IDocument): Promise<RawExtractionResult | GuardrailResult>;
    /**
     * Extracts numeric tokens from the raw text using regex patterns.
     * @param text The raw text to extract tokens from.
     * @returns Array of numeric token strings.
     */
    private extractNumericTokens;
    /**
     * Extracts currency hint from the text.
     * @param text The raw text to analyze.
     * @returns Currency hint string.
     */
    private extractCurrencyHint;
    /**
     * Calculates confidence score based on text quality and token count.
     * @param text The raw text.
     * @param tokens The extracted tokens.
     * @returns Confidence score between 0 and 1.
     */
    private calculateConfidence;
    /**
     * Determines the status based on tokens and confidence.
     * @param tokens The extracted tokens.
     * @param confidence The confidence score.
     * @returns Status string.
     */
    private determineStatus;
    /**
     * Gets the reason for a non-ok status.
     * @param status The status.
     * @returns Reason string.
     */
    private getStatusReason;
    /**
     * Determines if guardrail should be triggered.
     * @param confidence The confidence score.
     * @param status The status.
     * @returns True if guardrail should be triggered.
     */
    private shouldTriggerGuardrail;
    /**
     * Sets the next processor in the chain.
     * @param next The next processor.
     * @returns The next processor for chaining.
     */
    setNext(next: IAmountProcessor<any, any>): IAmountProcessor<any, any>;
    /**
     * Gets the next processor in the chain.
     * @returns The next processor or undefined.
     */
    getNext(): IAmountProcessor<any, any> | undefined;
}
//# sourceMappingURL=OcrTextExtractionProcessor.d.ts.map