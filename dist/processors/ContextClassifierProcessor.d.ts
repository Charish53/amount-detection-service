import { IAmountProcessor } from '../interfaces/IAmountProcessor';
import { NormalizationResult } from '../models/NormalizationResult';
import { ClassificationResult } from '../models/ClassificationResult';
import { GuardrailResult } from '../models/GuardrailResult';
import { IContextStrategy } from '../interfaces/IContextStrategy';
/**
 * Processor responsible for Step 3: Context classification.
 * Uses strategy pattern to classify normalized amounts based on their context.
 */
export declare class ContextClassifierProcessor implements IAmountProcessor<NormalizationResult, ClassificationResult> {
    private nextProcessor?;
    private contextStrategy;
    constructor(contextStrategy: IContextStrategy);
    /**
     * Processes normalized amounts and classifies them by context.
     * @param input The normalization result to process.
     * @returns A Promise resolving to ClassificationResult or GuardrailResult.
     */
    process(input: NormalizationResult): Promise<ClassificationResult | GuardrailResult>;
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
//# sourceMappingURL=ContextClassifierProcessor.d.ts.map