/**
 * Defines the contract for a processing step in the amount detection pipeline.
 * Each processor takes an input (which could be the output of the previous step)
 * and returns an enriched output, or a GuardrailResult if an error or
 * insufficient confidence occurs.
 */
export interface IAmountProcessor<TInput, TOutput> {
    /**
     * Processes the input data.
     * @param input The data to be processed.
     * @returns A Promise resolving to the processed output or a GuardrailResult if a guardrail condition is met.
     */
    process(input: TInput): Promise<TOutput | import('../models/GuardrailResult').GuardrailResult>;
    /**
     * Sets the next processor in the chain of responsibility.
     * @param next The next processor in the pipeline.
     */
    setNext(next: IAmountProcessor<any, any>): IAmountProcessor<any, any>;
    /**
     * Gets the next processor in the chain.
     * @returns The next processor, or undefined if this is the last one.
     */
    getNext(): IAmountProcessor<any, any> | undefined;
}
//# sourceMappingURL=IAmountProcessor.d.ts.map