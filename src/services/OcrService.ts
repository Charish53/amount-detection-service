import { IOcrEngine } from '../interfaces/IOcrEngine';

/**
 * Mock OCR service implementation for demonstration purposes.
 * In a real implementation, this would integrate with actual OCR providers
 * like Google Vision API, AWS Textract, or Azure Computer Vision.
 */
export class OcrService implements IOcrEngine {
    /**
     * Performs OCR on an image buffer or processes raw text input.
     * @param input The image data (as Buffer) or raw text string to perform OCR on.
     * @returns A Promise resolving to the extracted raw text from the document.
     * @throws Error if OCR processing fails.
     */
    async performOcr(input: Buffer | string): Promise<string> {
        try {
            // If input is already a string, return it directly
            if (typeof input === 'string') {
                return input;
            }

            // For image buffers, simulate OCR processing
            // In a real implementation, this would call an actual OCR service
            await this.simulateOcrDelay();
            
            // Mock OCR result - in reality this would come from the OCR service
            return this.generateMockOcrText();
        } catch (error) {
            throw new Error(`OCR processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }

    /**
     * Simulates the delay that would occur during actual OCR processing.
     */
    private async simulateOcrDelay(): Promise<void> {
        const delay = Math.random() * 1000 + 500; // 500-1500ms delay
        return new Promise(resolve => setTimeout(resolve, delay));
    }

    /**
     * Generates mock OCR text for demonstration purposes.
     * In a real implementation, this would be replaced with actual OCR results.
     */
    private generateMockOcrText(): string {
        const mockTexts = [
            "Medical Bill\nTotal Amount: INR 1,250.00\nPaid: INR 500.00\nDue: INR 750.00",
            "Invoice #12345\nServices: INR 2,500\nTax: INR 450\nTotal: INR 2,950",
            "Receipt\nItem 1: Rs. 150\nItem 2: Rs. 200\nTotal: Rs. 350",
            "Prescription\nMedicine A: ₹800\nMedicine B: ₹600\nTotal Cost: ₹1,400"
        ];
        
        const randomIndex = Math.floor(Math.random() * mockTexts.length);
        const selectedText = mockTexts[randomIndex];
        return selectedText || mockTexts[0] || '';
    }
}
