export type DownloadPayload = { filename: string; mimeType: string; base64: string };

export class ReportStorageService {
  static toPayload(filename: string, mimeType: string, data: string | Uint8Array | ArrayBuffer): DownloadPayload {
    const bytes = typeof data === 'string' ? new TextEncoder().encode(data) : data instanceof ArrayBuffer ? new Uint8Array(data) : data;
    return { filename, mimeType, base64: Buffer.from(bytes).toString('base64') };
  }
}
