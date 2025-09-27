"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AmountDetectionPipelineBuilder = void 0;
const OcrTextExtractionProcessor_1 = require("../processors/OcrTextExtractionProcessor");
const NumericNormalizerProcessor_1 = require("../processors/NumericNormalizerProcessor");
const ContextClassifierProcessor_1 = require("../processors/ContextClassifierProcessor");
const FinalOutputFormatter_1 = require("../processors/FinalOutputFormatter");
const GuardrailProcessor_1 = require("../processors/GuardrailProcessor");
/**
 * Builder class for constructing the amount detection pipeline.
 * Implements the Builder pattern to create complex processing chains.
 */
class AmountDetectionPipelineBuilder {
    constructor(ocrEngine, contextStrategy, guardrail) {
        this.ocrEngine = ocrEngine;
        this.contextStrategy = contextStrategy;
        this.guardrail = guardrail;
    }
    /**
     * Builds the complete processing pipeline.
     * @returns The first processor in the chain.
     */
    buildPipeline() {
        // Create all processors
        const ocrProcessor = new OcrTextExtractionProcessor_1.OcrTextExtractionProcessor(this.ocrEngine);
        const normalizerProcessor = new NumericNormalizerProcessor_1.NumericNormalizerProcessor();
        const classifierProcessor = new ContextClassifierProcessor_1.ContextClassifierProcessor(this.contextStrategy);
        const formatterProcessor = new FinalOutputFormatter_1.FinalOutputFormatter();
        // Create guardrail processors for different stages
        const ocrGuardrail = new GuardrailProcessor_1.GuardrailProcessor(this.guardrail);
        const normalizerGuardrail = new GuardrailProcessor_1.GuardrailProcessor(this.guardrail);
        const classifierGuardrail = new GuardrailProcessor_1.GuardrailProcessor(this.guardrail);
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
    buildMinimalPipeline() {
        const ocrProcessor = new OcrTextExtractionProcessor_1.OcrTextExtractionProcessor(this.ocrEngine);
        const normalizerProcessor = new NumericNormalizerProcessor_1.NumericNormalizerProcessor();
        const classifierProcessor = new ContextClassifierProcessor_1.ContextClassifierProcessor(this.contextStrategy);
        const formatterProcessor = new FinalOutputFormatter_1.FinalOutputFormatter();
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
    buildCustomPipeline(processors) {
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
        return processors[0];
    }
}
exports.AmountDetectionPipelineBuilder = AmountDetectionPipelineBuilder;
//# sourceMappingURL=AmountDetectionPipelineBuilder.js.map