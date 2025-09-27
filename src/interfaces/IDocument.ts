/**
 * Represents the input document for the amount detection service.
 * Can be either raw text or an image buffer.
 */
export interface IDocument {
    content: string | Buffer; // Raw text or image buffer
    type: 'text' | 'image';   // Type of content
}
