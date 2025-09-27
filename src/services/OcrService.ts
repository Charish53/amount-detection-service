import { IOcrEngine } from '../interfaces/IOcrEngine';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

/**
 * Native Tesseract OCR service implementation using system Tesseract.
 * This service uses the native Tesseract command-line tool for better performance
 * and reliability with receipt/bill image processing.
 */
export class OcrService implements IOcrEngine {
    private readonly language: string;
    private readonly primaryPsm: number;
    private readonly execAsync = promisify(exec);
    private lastConfidence: number = 0;

    constructor(language: string = 'eng', psm: number = 8) {
        this.language = language;
        this.primaryPsm = psm; // PSM 8 is optimized for single words/receipts
    }

    /**
     * Performs OCR on an image buffer or processes raw text input.
     * @param input The image data (as Buffer) or raw text string to perform OCR on.
     * @returns A Promise resolving to the extracted raw text from the document.
     * @throws Error if OCR processing fails.
     */
    async performOcr(input: Buffer | string): Promise<string> {
        try {
            if (typeof input === 'string') {
                // If input is already text, return it directly
                return input;
            }

            // Create temporary file for image processing
            const tempDir = os.tmpdir();
            const inputFile = path.join(tempDir, `ocr_input_${Date.now()}.png`);
            const outputBase = path.join(tempDir, `ocr_output_${Date.now()}`);

            try {
                // Write image buffer to temporary file
                fs.writeFileSync(inputFile, input);

                // Try multiple PSM modes for better accuracy, starting with the configured one
                const psmModes = [this.primaryPsm, 8, 6, 7, 13].filter((v, i, a) => a.indexOf(v) === i); // Remove duplicates
                let bestResult = '';
                let bestConfidence = 0;

                for (const psm of psmModes) {
                    try {
                        // Build Tesseract command with optimized settings
                        const tesseractCmd = [
                            'tesseract',
                            `"${inputFile}"`,
                            `"${outputBase}_${psm}"`,
                            '-l', this.language,
                            '--psm', psm.toString(),
                            '--oem', '1', // Use LSTM OCR engine
                            '-c', 'tessedit_char_whitelist=0123456789.,Rs$€£₹INRUSDEURGBPabcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ:() \n\t-',
                            '-c', 'preserve_interword_spaces=1'
                        ].join(' ');

                        // Execute Tesseract
                        await this.execAsync(tesseractCmd);
                        
                        // Read the output file
                        const outputFile = `${outputBase}_${psm}.txt`;
                        if (fs.existsSync(outputFile)) {
                            const text = fs.readFileSync(outputFile, 'utf-8').trim();
                            
                            // Calculate confidence (estimate based on text quality)
                            const confidence = this.estimateConfidence(text);
                            
                            // Check if this result is better
                            if (confidence > bestConfidence && text && text.length > 0) {
                                bestResult = text;
                                bestConfidence = confidence;
                                this.lastConfidence = confidence;
                            }

                            // Clean up output file
                            fs.unlinkSync(outputFile);

                            // If we get a good result, break early
                            if (confidence > 80 && this.containsRelevantContent(text)) {
                                break;
                            }
                        }
                    } catch (psmError) {
                        console.warn(`Native Tesseract PSM ${psm} failed:`, psmError);
                        continue;
                    }
                }
                
                return bestResult || '';
            } finally {
                // Clean up input file
                if (fs.existsSync(inputFile)) {
                    fs.unlinkSync(inputFile);
                }
            }
        } catch (error) {
            console.error('Native OCR Error:', error);
            
            // Check if Tesseract is not installed
            if (error instanceof Error && (error.message.includes('not found') || error.message.includes('command not found'))) {
                throw new Error(`Tesseract OCR is not installed. Please install it using: sudo apt install tesseract-ocr tesseract-ocr-eng. See TESSERACT_SETUP.md for details.`);
            }
            
            throw new Error(`Native OCR processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }

    /**
     * Estimates OCR confidence based on text quality indicators
     * @param text The OCR extracted text
     * @returns Estimated confidence score (0-100)
     */
    private estimateConfidence(text: string): number {
        if (!text || text.trim().length === 0) return 0;
        
        let confidence = 50; // Base confidence
        
        // Boost for relevant content
        if (this.containsRelevantContent(text)) {
            confidence += 30;
        }
        
        // Boost for numbers
        const numberMatches = text.match(/\d+/g);
        if (numberMatches && numberMatches.length > 0) {
            confidence += 10;
        }
        
        // Boost for currency symbols
        if (/[Rs₹$€£]|INR|USD|EUR|GBP/.test(text)) {
            confidence += 10;
        }
        
        // Penalize for too many special characters (noise)
        const specialCharRatio = (text.match(/[^a-zA-Z0-9\s.,:-]/g) || []).length / text.length;
        if (specialCharRatio > 0.3) {
            confidence -= 20;
        }
        
        // Penalize for very short text
        if (text.trim().length < 10) {
            confidence -= 10;
        }
        
        return Math.max(0, Math.min(100, confidence));
    }


    /**
     * Checks if OCR text contains relevant content for receipts/bills
     * @param text The OCR extracted text
     * @returns True if text seems relevant
     */
    private containsRelevantContent(text: string): boolean {
        const relevantKeywords = /(?:total|amount|bill|paid|due|receipt|invoice|rs|inr|\$|€|£|₹|\d{2,})/i;
        return relevantKeywords.test(text);
    }

    /**
     * No resources to terminate with native Tesseract
     */
    async terminate(): Promise<void> {
        // No resources to clean up with native Tesseract
    }

    /**
     * Gets OCR confidence score for the last processed image.
     * @returns Promise resolving to confidence score (0-100)
     */
    async getConfidence(): Promise<number> {
        return this.lastConfidence || 85;
    }
}
