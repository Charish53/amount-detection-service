import { IAmountProcessor } from '../interfaces/IAmountProcessor';
import { RawExtractionResult } from '../models/RawExtractionResult';
import { NormalizationResult } from '../models/NormalizationResult';
import { GuardrailResult } from '../models/GuardrailResult';
/**
 * Processor responsible for Step 2: Numeric normalization.
 * Converts raw numeric tokens into normalized numbers.
 */
export declare class NumericNormalizerProcessor implements IAmountProcessor<RawExtractionResult, NormalizationResult> {
    private nextProcessor?;
    /**
     * Processes raw extraction result and normalizes numeric tokens.
     * @param input The raw extraction result to process.
     * @returns A Promise resolving to NormalizationResult or GuardrailResult.
     */
    process(input: RawExtractionResult): Promise<NormalizationResult | GuardrailResult>;
    /**
     * Normalizes raw tokens to numeric values.
     * @param tokens Array of raw token strings.
     * @returns Array of normalized numbers.
     */
    private normalizeTokens;
    /**
     * Cleans a token by removing currency symbols and extra characters.
     * @param token The raw token to clean.
     * @returns Cleaned token string.
     */
    private cleanToken;
    /**
     * Parses a cleaned token string to a number.
     * @param cleanedToken The cleaned token string.
     * @returns Parsed number.
     */
    private parseNumber;
    /**
     * Calculates confidence score for normalization.
     * @param rawTokens Original raw tokens.
     * @param normalizedAmounts Successfully normalized amounts.
     * @param previousConfidence Previous step confidence.
     * @returns Normalization confidence score.
     */
    private calculateNormalizationConfidence;
    /**
     * Determines the status based on normalized amounts and confidence.
     * @param normalizedAmounts The normalized amounts.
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
//# sourceMappingURL=NumericNormalizerProcessor.d.ts.map