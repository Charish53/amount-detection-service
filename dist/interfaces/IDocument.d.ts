/**
 * Represents the input document for the amount detection service.
 * Can be either raw text or an image buffer.
 */
export interface IDocument {
    content: string | Buffer;
    type: 'text' | 'image';
}
//# sourceMappingURL=IDocument.d.ts.map