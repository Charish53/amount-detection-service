import { IAmountProcessor } from '../interfaces/IAmountProcessor';
import { IOcrEngine } from '../interfaces/IOcrEngine';
import { IContextStrategy } from '../interfaces/IContextStrategy';
import { IGuardrail } from '../interfaces/IGuardrail';
/**
 * Builder class for constructing the amount detection pipeline.
 * Implements the Builder pattern to create complex processing chains.
 */
export declare class AmountDetectionPipelineBuilder {
    private ocrEngine;
    private contextStrategy;
    private guardrail;
    constructor(ocrEngine: IOcrEngine, contextStrategy: IContextStrategy, guardrail: IGuardrail);
    /**
     * Builds the complete processing pipeline.
     * @returns The first processor in the chain.
     */
    buildPipeline(): IAmountProcessor<any, any>;
    /**
     * Builds a minimal pipeline without guardrails (for testing).
     * @returns The first processor in the chain.
     */
    buildMinimalPipeline(): IAmountProcessor<any, any>;
    /**
     * Builds a custom pipeline with specific processors.
     * @param processors Array of processors in order.
     * @returns The first processor in the chain.
     */
    buildCustomPipeline(processors: IAmountProcessor<any, any>[]): IAmountProcessor<any, any>;
}
//# sourceMappingURL=AmountDetectionPipelineBuilder.d.ts.map