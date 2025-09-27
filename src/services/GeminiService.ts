import { ILlmService } from './LlmService';

/**
 * Google Gemini LLM service implementation for enhanced text processing
 */
export class GeminiService implements ILlmService {
    private apiKey: string;
    private readonly model: string;
    private readonly baseUrl: string = 'https://generativelanguage.googleapis.com/v1beta';

    constructor(apiKey: string, model: string = 'gemini-1.5-flash') {
        this.apiKey = apiKey;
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

            const response = await this.callGeminiAPI(prompt);
            return response || text;
        } catch (error) {
            console.warn('Gemini text enhancement failed, using original text:', error);
            return text;
        }
    }

    /**
     * Uses Gemini to classify monetary amounts by their context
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

            const response = await this.callGeminiAPI(prompt);
            if (response) {
                try {
                    const parsed = JSON.parse(response);
                    if (Array.isArray(parsed)) {
                        return parsed;
                    }
                } catch (parseError) {
                    console.warn('Failed to parse Gemini response:', parseError);
                }
            }
        } catch (error) {
            console.warn('Gemini context classification failed:', error);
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

            const response = await this.callGeminiAPI(prompt);
            if (response) {
                try {
                    return JSON.parse(response);
                } catch (parseError) {
                    console.warn('Failed to parse Gemini validation response:', parseError);
                }
            }
        } catch (error) {
            console.warn('Gemini amount validation failed:', error);
        }

        // Fallback: assume valid
        return { valid: true, reason: 'Gemini validation unavailable' };
    }

    /**
     * Calls the Gemini API with the given prompt
     * @param prompt The prompt to send
     * @returns The response text
     */
    private async callGeminiAPI(prompt: string): Promise<string | null> {
        try {
            const url = `${this.baseUrl}/models/${this.model}:generateContent?key=${this.apiKey}`;
            
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: prompt
                        }]
                    }],
                    generationConfig: {
                        temperature: 0.1,
                        maxOutputTokens: 1000,
                    }
                })
            });

            if (!response.ok) {
                throw new Error(`Gemini API error: ${response.status} ${response.statusText}`);
            }

            const data = await response.json() as any;
            return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
        } catch (error) {
            console.error('Gemini API call failed:', error);
            throw error;
        }
    }
}
