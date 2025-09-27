import OpenAI from 'openai';

/**
 * Interface for LLM service operations
 */
export interface ILlmService {
    enhanceTextExtraction(text: string): Promise<string>;
    classifyAmountContext(text: string, amounts: number[]): Promise<Array<{amount: number, context: string, confidence: number}>>;
    validateAmounts(text: string, amounts: number[]): Promise<{valid: boolean, reason?: string}>;
}

/**
 * OpenAI LLM service implementation for enhanced text processing
 */
export class LlmService implements ILlmService {
    private openai: OpenAI;
    private readonly model: string;

    constructor(apiKey: string, model: string = 'gpt-3.5-turbo') {
        this.openai = new OpenAI({ apiKey });
        this.model = model;
    }

    /**
     * Enhances OCR text extraction by cleaning and correcting common OCR errors
     * @param text Raw OCR text
     * @returns Enhanced and cleaned text
     */
    async enhanceTextExtraction(text: string): Promise<string> {
        try {
            const prompt = `Please clean and correct the following OCR text, fixing common OCR errors while preserving all monetary amounts and their context. Only return the corrected text, no explanations:

${text}`;

            const response = await this.openai.chat.completions.create({
                model: this.model,
                messages: [{ role: 'user', content: prompt }],
                max_tokens: 1000,
                temperature: 0.1
            });

            return response.choices[0]?.message?.content?.trim() || text;
        } catch (error) {
            console.warn('LLM text enhancement failed, using original text:', error);
            return text;
        }
    }

    /**
     * Uses LLM to classify monetary amounts by their context
     * @param text Document text
     * @param amounts Array of detected amounts
     * @returns Array of classified amounts with context
     */
    async classifyAmountContext(text: string, amounts: number[]): Promise<Array<{amount: number, context: string, confidence: number}>> {
        try {
            const prompt = `You are an expert at analyzing medical and financial documents. Analyze the following text and classify each monetary amount by its context.

IMPORTANT: Return ONLY a valid JSON array. No explanations or additional text.

Context types to use:
- total_bill: Total amount owed or billed
- paid: Amount already paid
- due: Amount still owed/outstanding
- discount: Discount amount
- tax: Tax amount (VAT, GST, etc.)
- subtotal: Subtotal before taxes/discounts
- insurance: Insurance coverage amount
- copay: Copayment amount
- deductible: Deductible amount
- other: Any other monetary amount

Document text: "${text}"

Amounts to classify: ${amounts.join(', ')}

Return JSON array format:
[
  {"amount": 1250, "context": "total_bill", "confidence": 0.9},
  {"amount": 500, "context": "paid", "confidence": 0.8}
]`;

            const response = await this.openai.chat.completions.create({
                model: this.model,
                messages: [{ role: 'user', content: prompt }],
                max_tokens: 800,
                temperature: 0.1
            });

            const result = response.choices[0]?.message?.content?.trim();
            if (result) {
                try {
                    const parsed = JSON.parse(result);
                    if (Array.isArray(parsed)) {
                        return parsed;
                    }
                } catch (parseError) {
                    console.warn('Failed to parse LLM response:', parseError);
                }
            }
        } catch (error) {
            console.warn('LLM context classification failed:', error);
        }

        // Fallback: return amounts with generic context
        return amounts.map(amount => ({
            amount,
            context: 'other',
            confidence: 0.5
        }));
    }

    /**
     * Validates detected amounts against the document context
     * @param text Document text
     * @param amounts Array of detected amounts
     * @returns Validation result
     */
    async validateAmounts(text: string, amounts: number[]): Promise<{valid: boolean, reason?: string}> {
        try {
            const prompt = `Validate if these monetary amounts make sense in the context of this document. Return a JSON object with "valid" (boolean) and "reason" (string) fields.

Text: ${text}
Amounts: ${amounts.join(', ')}

Return only valid JSON:`;

            const response = await this.openai.chat.completions.create({
                model: this.model,
                messages: [{ role: 'user', content: prompt }],
                max_tokens: 200,
                temperature: 0.1
            });

            const result = response.choices[0]?.message?.content?.trim();
            if (result) {
                try {
                    return JSON.parse(result);
                } catch (parseError) {
                    console.warn('Failed to parse LLM validation response:', parseError);
                }
            }
        } catch (error) {
            console.warn('LLM amount validation failed:', error);
        }

        // Fallback: assume valid
        return { valid: true, reason: 'LLM validation unavailable' };
    }

    /**
     * Extracts structured information from medical documents
     * @param text Document text
     * @returns Structured document information
     */
    async extractDocumentInfo(text: string): Promise<{
        documentType: string;
        patientInfo?: string;
        providerInfo?: string;
        date?: string;
        amounts: Array<{value: number, type: string, description?: string}>;
    }> {
        try {
            const prompt = `Extract structured information from this medical document. Return a JSON object with:
- documentType: "bill", "invoice", "receipt", "prescription", "insurance_claim", or "other"
- patientInfo: patient name or ID if found
- providerInfo: doctor/hospital/clinic name if found
- date: document date if found
- amounts: array of objects with "value", "type" (total_bill, paid, due, etc.), and "description"

Text: ${text}

Return only valid JSON:`;

            const response = await this.openai.chat.completions.create({
                model: this.model,
                messages: [{ role: 'user', content: prompt }],
                max_tokens: 800,
                temperature: 0.2
            });

            const result = response.choices[0]?.message?.content?.trim();
            if (result) {
                try {
                    return JSON.parse(result);
                } catch (parseError) {
                    console.warn('Failed to parse LLM document info response:', parseError);
                }
            }
        } catch (error) {
            console.warn('LLM document info extraction failed:', error);
        }

        // Fallback: basic structure
        return {
            documentType: 'other',
            amounts: []
        };
    }
}
