import { IDocument } from '../interfaces/IDocument';
import { FinalAmountResult } from '../models/FinalAmountResult';
import { GuardrailResult } from '../models/GuardrailResult';
import { AmountDetectionPipelineBuilder } from '../builders/AmountDetectionPipelineBuilder';
/**
 * Main orchestrator service for the amount detection pipeline.
 * Uses dependency injection and the Chain of Responsibility pattern
 * to process documents through multiple stages.
 */
export declare class AmountDetectionService {
    private pipelineBuilder;
    constructor(pipelineBuilder: AmountDetectionPipelineBuilder);
    /**
     * Processes a document through the complete amount detection pipeline.
     * @param document The input document (text or image) to process.
     * @returns A Promise resolving to the final amount detection result or guardrail result.
     */
    detectAmounts(document: IDocument): Promise<FinalAmountResult | GuardrailResult>;
    /**
     * Type guard to check if a result is a GuardrailResult.
     * @param result The result to check.
     * @returns True if the result is a GuardrailResult.
     */
    private isGuardrailResult;
    /**
     * Processes multiple documents in batch.
     * @param documents Array of documents to process.
     * @returns A Promise resolving to an array of results.
     */
    detectAmountsBatch(documents: IDocument[]): Promise<(FinalAmountResult | GuardrailResult)[]>;
}
//# sourceMappingURL=AmountDetectionService.d.ts.map