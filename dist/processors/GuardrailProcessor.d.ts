import { IAmountProcessor } from '../interfaces/IAmountProcessor';
import { GuardrailResult } from '../models/GuardrailResult';
import { IGuardrail } from '../interfaces/IGuardrail';
/**
 * Processor responsible for applying guardrail logic throughout the pipeline.
 * This processor can be inserted at any point in the chain to check for
 * guardrail conditions and halt processing if necessary.
 */
export declare class GuardrailProcessor implements IAmountProcessor<any, any> {
    private nextProcessor?;
    private guardrail;
    constructor(guardrail: IGuardrail);
    /**
     * Processes input and applies guardrail logic.
     * @param input The input to process.
     * @returns A Promise resolving to the input or a GuardrailResult.
     */
    process(input: any): Promise<any | GuardrailResult>;
    /**
     * Extracts confidence score from input.
     * @param input The input object.
     * @returns Confidence score.
     */
    private extractConfidence;
    /**
     * Extracts status from input.
     * @param input The input object.
     * @returns Status string.
     */
    private extractStatus;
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
//# sourceMappingURL=GuardrailProcessor.d.ts.map