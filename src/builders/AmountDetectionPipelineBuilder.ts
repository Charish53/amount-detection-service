import { IAmountProcessor } from '../interfaces/IAmountProcessor';
import { OcrTextExtractionProcessor } from '../processors/OcrTextExtractionProcessor';
import { NumericNormalizerProcessor } from '../processors/NumericNormalizerProcessor';
import { ContextClassifierProcessor } from '../processors/ContextClassifierProcessor';
import { FinalOutputFormatter } from '../processors/FinalOutputFormatter';
import { GuardrailProcessor } from '../processors/GuardrailProcessor';
import { IOcrEngine } from '../interfaces/IOcrEngine';
import { IContextStrategy } from '../interfaces/IContextStrategy';
import { IGuardrail } from '../interfaces/IGuardrail';

/**
 * Builder class for constructing the amount detection pipeline.
 * Implements the Builder pattern to create complex processing chains.
 */
export class AmountDetectionPipelineBuilder {
    private ocrEngine: IOcrEngine;
    private contextStrategy: IContextStrategy;
    private guardrail: IGuardrail;

    constructor(ocrEngine: IOcrEngine, contextStrategy: IContextStrategy, guardrail: IGuardrail) {
        this.ocrEngine = ocrEngine;
        this.contextStrategy = contextStrategy;
        this.guardrail = guardrail;
    }

    /**
     * Builds the complete processing pipeline.
     * @returns The first processor in the chain.
     */
    buildPipeline(): IAmountProcessor<any, any> {
        // Create all processors
        const ocrProcessor = new OcrTextExtractionProcessor(this.ocrEngine);
        const normalizerProcessor = new NumericNormalizerProcessor();
        const classifierProcessor = new ContextClassifierProcessor(this.contextStrategy);
        const formatterProcessor = new FinalOutputFormatter();
        
        // Create guardrail processors for different stages
        const ocrGuardrail = new GuardrailProcessor(this.guardrail);
        const normalizerGuardrail = new GuardrailProcessor(this.guardrail);
        const classifierGuardrail = new GuardrailProcessor(this.guardrail);

        // Chain the processors together
        ocrProcessor
            .setNext(ocrGuardrail)
            .setNext(normalizerProcessor)
            .setNext(normalizerGuardrail)
            .setNext(classifierProcessor)
            .setNext(classifierGuardrail)
            .setNext(formatterProcessor);

        return ocrProcessor;
    }

    /**
     * Builds a minimal pipeline without guardrails (for testing).
     * @returns The first processor in the chain.
     */
    buildMinimalPipeline(): IAmountProcessor<any, any> {
        const ocrProcessor = new OcrTextExtractionProcessor(this.ocrEngine);
        const normalizerProcessor = new NumericNormalizerProcessor();
        const classifierProcessor = new ContextClassifierProcessor(this.contextStrategy);
        const formatterProcessor = new FinalOutputFormatter();

        // Chain the processors together
        ocrProcessor
            .setNext(normalizerProcessor)
            .setNext(classifierProcessor)
            .setNext(formatterProcessor);

        return ocrProcessor;
    }

    /**
     * Builds a custom pipeline with specific processors.
     * @param processors Array of processors in order.
     * @returns The first processor in the chain.
     */
    buildCustomPipeline(processors: IAmountProcessor<any, any>[]): IAmountProcessor<any, any> {
        if (processors.length === 0) {
            throw new Error('At least one processor is required');
        }

        // Chain the processors together
        for (let i = 0; i < processors.length - 1; i++) {
            const currentProcessor = processors[i];
            const nextProcessor = processors[i + 1];
            if (currentProcessor && nextProcessor) {
                currentProcessor.setNext(nextProcessor);
            }
        }

        return processors[0]!;
    }
}
