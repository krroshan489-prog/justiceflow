import JSZip from 'jszip';

const ZIP_MAGIC_0 = 0x50; // 'P'
const ZIP_MAGIC_1 = 0x4b; // 'K'

/**
 * Extracts readable text and per-page metadata from an uploaded PDF or ZIP buffer.
 * Uses JSZip for archive unpacking and pdf-parse for high-fidelity server-side PDF extraction.
 */
export async function parseDocumentBuffer(rawBuffer) {
  if (!Buffer.isBuffer(rawBuffer) || rawBuffer.length === 0) {
    const err = new Error('Uploaded file buffer is empty.');
    err.statusCode = 400;
    throw err;
  }

  let pdfBuffer = rawBuffer;
  let plainTextFallback = null;

  // 1. If uploaded as ZIP (magic bytes PK\x03\x04), extract inner PDF or text docket
  if (rawBuffer.length > 4 && rawBuffer[0] === ZIP_MAGIC_0 && rawBuffer[1] === ZIP_MAGIC_1) {
    const zip = await JSZip.loadAsync(rawBuffer);
    let foundPdf = false;
    let fallbackEntry = null;

    for (const [name, entry] of Object.entries(zip.files)) {
      if (entry.dir) continue;
      const lower = name.toLowerCase();
      if (lower.endsWith('.pdf')) {
        const u8 = await entry.async('uint8array');
        pdfBuffer = Buffer.from(u8);
        foundPdf = true;
        break;
      }
      if (!fallbackEntry && (lower.endsWith('.txt') || lower.endsWith('.md') || lower.endsWith('.html') || lower.endsWith('.htm'))) {
        fallbackEntry = entry;
      }
    }

    if (!foundPdf && fallbackEntry) {
      plainTextFallback = await fallbackEntry.async('string');
    } else if (!foundPdf) {
      const err = new Error('ZIP archive does not contain a supported PDF or text docket.');
      err.statusCode = 400;
      throw err;
    }
  }

  if (plainTextFallback !== null) {
    const cleaned = plainTextFallback.trim();
    const hasRealText = cleaned.length >= 35;
    return {
      success: true,
      totalPages: 1,
      pages: [
        {
          pageNumber: 1,
          text: cleaned,
          charCount: cleaned.length,
          isLikelyScanned: !hasRealText,
        },
      ],
      fullText: cleaned,
      isScanned: !hasRealText,
      confidence: hasRealText ? 100 : 30,
    };
  }

  // 2. Parse PDF buffer using pdf-parse v2
  const { PDFParse } = await import('pdf-parse');
  const parser = new PDFParse(new Uint8Array(pdfBuffer));

  try {
    await parser.load();
    const textResult = await parser.getText();

    const pages = (textResult.pages || []).map((p, idx) => {
      const pageText = (p.text || '').trim();
      return {
        pageNumber: idx + 1,
        text: pageText,
        charCount: pageText.length,
        isLikelyScanned: pageText.length < 25,
      };
    });

    const fullText = (textResult.text || '').trim();
    const isScanned = fullText.length < 35;
    const confidence = isScanned ? 30 : 100;

    return {
      success: true,
      totalPages: pages.length,
      pages,
      fullText,
      isScanned,
      confidence,
    };
  } finally {
    if (typeof parser.destroy === 'function') {
      await parser.destroy().catch(() => {});
    }
  }
}
