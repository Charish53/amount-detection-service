import { IAmountProcessor } from '../interfaces/IAmountProcessor';
import { ClassificationResult } from '../models/ClassificationResult';
import { FinalAmountResult } from '../models/FinalAmountResult';
import { GuardrailResult } from '../models/GuardrailResult';
/**
 * Processor responsible for Step 4: Final output formatting.
 * Creates the final structured JSON output with labeled amounts and provenance.
 */
export declare class FinalOutputFormatter implements IAmountProcessor<ClassificationResult, FinalAmountResult> {
    private nextProcessor?;
    /**
     * Processes classified amounts and creates the final structured output.
     * @param input The classification result to process.
     * @returns A Promise resolving to FinalAmountResult or GuardrailResult.
     */
    process(input: ClassificationResult): Promise<FinalAmountResult | GuardrailResult>;
    /**
     * Creates labeled amounts with provenance information.
     * @param input The classification result.
     * @returns Array of labeled amounts.
     */
    private createLabeledAmounts;
    /**
     * Finds the source token for a given value.
     * @param value The numeric value to find.
     * @param rawTokens The array of raw tokens.
     * @returns The source token string.
     */
    private findSourceToken;
    /**
     * Cleans a token for comparison purposes.
     * @param token The raw token to clean.
     * @returns Cleaned token string.
     */
    private cleanTokenForComparison;
    /**
     * Calculates overall confidence for the entire process.
     * @param input The classification result.
     * @returns Overall confidence score.
     */
    private calculateOverallConfidence;
    /**
     * Determines if guardrail should be triggered.
     * @param confidence The overall confidence score.
     * @param amountCount The number of labeled amounts.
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
//# sourceMappingURL=FinalOutputFormatter.d.ts.map