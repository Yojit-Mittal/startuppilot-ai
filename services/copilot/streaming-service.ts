export class StreamingService {
  static chunkText(text: string, chunkSize = 18) {
    const chunks: string[] = [];
    for (let index = 0; index < text.length; index += chunkSize) chunks.push(text.slice(index, index + chunkSize));
    return chunks;
  }
}
