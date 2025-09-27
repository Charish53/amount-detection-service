import { IOcrEngine } from '../interfaces/IOcrEngine';
import { createWorker } from 'tesseract.js';

/**
 * Tesseract OCR service implementation for real OCR processing.
 * This service integrates with Tesseract.js for optical character recognition
 * and includes image preprocessing for better accuracy.
 */
export class OcrService implements IOcrEngine {
    private worker: any = null;
    private readonly language: string;
    private readonly psm: number;

    constructor(language: string = 'eng', psm: number = 6) {
        this.language = language;
        this.psm = psm;
    }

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

            // Initialize worker if not already done
            if (!this.worker) {
                await this.initializeWorker();
            }

            // Perform OCR using Tesseract (simplified for reliability)
            const { data: { text } } = await this.worker.recognize(input);
            
            return text.trim();
        } catch (error) {
            console.error('OCR Error:', error);
            throw new Error(`OCR processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }

    /**
     * Initializes the Tesseract worker with specified language and PSM mode.
     */
    private async initializeWorker(): Promise<void> {
        this.worker = await createWorker();

        await this.worker.loadLanguage(this.language);
        await this.worker.initialize(this.language);
        await this.worker.setParameters({
            tessedit_pageseg_mode: this.psm,
        });
    }


    /**
     * Terminates the worker to free up resources.
     */
    async terminate(): Promise<void> {
        if (this.worker) {
            await this.worker.terminate();
            this.worker = null;
        }
    }

    /**
     * Gets OCR confidence score for the last processed image.
     * @returns Promise resolving to confidence score (0-100)
     */
    async getConfidence(): Promise<number> {
        if (!this.worker) {
            return 0;
        }
        
        try {
            const { data: { confidence } } = await this.worker.getImageData();
            return confidence || 0;
        } catch (error) {
            console.warn('Failed to get confidence score:', error);
            return 0;
        }
    }
}
