/**
 * Defines the contract for an OCR (Optical Character Recognition) service.
 * This abstraction allows for different OCR providers to be swapped out
 * without affecting the core logic of the amount detection service.
 */
export interface IOcrEngine {
    /**
     * Performs OCR on an image buffer or a text input.
     * @param input The image data (as Buffer) or raw text string to perform OCR on.
     * @returns A Promise resolving to the extracted raw text from the document.
     * @throws Error if OCR processing fails.
     */
    performOcr(input: Buffer | string): Promise<string>;
}
//# sourceMappingURL=IOcrEngine.d.ts.map