import { IDocument } from '../interfaces/IDocument';
import { FinalAmountResult } from '../models/FinalAmountResult';
import { GuardrailResult } from '../models/GuardrailResult';
import { AmountDetectionPipelineBuilder } from '../builders/AmountDetectionPipelineBuilder';

/**
 * Main orchestrator service for the amount detection pipeline.
 * Uses dependency injection and the Chain of Responsibility pattern
 * to process documents through multiple stages.
 */
export class AmountDetectionService {
    private pipelineBuilder: AmountDetectionPipelineBuilder;

    constructor(pipelineBuilder: AmountDetectionPipelineBuilder) {
        this.pipelineBuilder = pipelineBuilder;
    }

    /**
     * Processes a document through the complete amount detection pipeline.
     * @param document The input document (text or image) to process.
     * @returns A Promise resolving to the final amount detection result or guardrail result.
     */
    async detectAmounts(document: IDocument): Promise<FinalAmountResult | GuardrailResult> {
        try {
            // Build the processing pipeline
            const pipeline = this.pipelineBuilder.buildPipeline();
            
            // Start processing with the document
            const result = await pipeline.process(document);
            
            // Check if the result is a guardrail result
            if (this.isGuardrailResult(result)) {
                return result;
            }
            
            // Return the final result
            return result as FinalAmountResult;
        } catch (error) {
            // Handle unexpected errors
            return {
                status: 'no_amounts_found',
                reason: `Processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`
            };
        }
    }

    /**
     * Type guard to check if a result is a GuardrailResult.
     * @param result The result to check.
     * @returns True if the result is a GuardrailResult.
     */
    private isGuardrailResult(result: any): result is GuardrailResult {
        return result && result.status === 'no_amounts_found' && 'reason' in result;
    }

    /**
     * Processes multiple documents in batch.
     * @param documents Array of documents to process.
     * @returns A Promise resolving to an array of results.
     */
    async detectAmountsBatch(documents: IDocument[]): Promise<(FinalAmountResult | GuardrailResult)[]> {
        const results: (FinalAmountResult | GuardrailResult)[] = [];
        
        for (const document of documents) {
            try {
                const result = await this.detectAmounts(document);
                results.push(result);
            } catch (error) {
                results.push({
                    status: 'no_amounts_found',
                    reason: `Batch processing failed for document: ${error instanceof Error ? error.message : 'Unknown error'}`
                });
            }
        }
        
        return results;
    }
}
