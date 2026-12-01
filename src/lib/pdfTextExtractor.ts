import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import JSZip from 'jszip';

export interface ExtractedUpload {
  text: string;
  innerFileName: string;
  originalFileName: string;
  fileSize: string;
  isZip: boolean;
}

/**
 * Extracts plain text across all pages from a PDF File or Uint8Array using in-memory PDF.js
 */
export async function extractTextFromPdf(input: File | Blob | Uint8Array | ArrayBuffer): Promise<string> {
  try {
    let uint8Array: Uint8Array;
    if (input instanceof Uint8Array) {
      uint8Array = input;
    } else if (input instanceof ArrayBuffer) {
      uint8Array = new Uint8Array(input);
    } else {
      const buffer = await input.arrayBuffer();
      uint8Array = new Uint8Array(buffer);
    }

    const loadingTask = (pdfjsLib as any).getDocument({
      data: uint8Array,
      useSystemFonts: true
    });

    const doc = await loadingTask.promise;
    let fullText = '';

    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item: any) => ('str' in item ? item.str : ''))
        .join(' ');
      fullText += `\n--- PAGE ${i} ---\n` + pageText;
    }

    return fullText.trim();
  } catch (error) {
    console.warn("PDF extraction fallback:", error);
    return "";
  }
}

/**
 * Robustly inspects any uploaded file.
 * If it is a ZIP archive, unpacks the primary document (.pdf, .txt, etc.) inside.
 * If it is a PDF, extracts all pages.
 * If it is a text document, extracts text.
 */
export async function extractTextAndMetaFromUpload(file: File): Promise<ExtractedUpload> {
  const originalFileName = file.name;
  const fileSize =
    file.size < 1024 * 1024
      ? `${(file.size / 1024).toFixed(1)} KB`
      : `${(file.size / (1024 * 1024)).toFixed(1)} MB`;

  const lowerName = originalFileName.toLowerCase();

  // 1. Handle ZIP Archives (e.g. Criminal-Docket-for-Case-Template.zip)
  if (lowerName.endsWith('.zip') || file.type.includes('zip')) {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const zip = await JSZip.loadAsync(arrayBuffer);

      // Find first PDF or readable document inside the zip
      let targetEntry: { name: string; file: any } | null = null;
      for (const [name, zipEntry] of Object.entries(zip.files)) {
        if (!zipEntry.dir) {
          if (name.toLowerCase().endsWith('.pdf')) {
            targetEntry = { name, file: zipEntry };
            break;
          }
          if (!targetEntry && (name.toLowerCase().endsWith('.txt') || name.toLowerCase().endsWith('.doc') || name.toLowerCase().endsWith('.docx'))) {
            targetEntry = { name, file: zipEntry };
          }
        }
      }

      if (targetEntry) {
        const cleanInnerName = targetEntry.name.split('/').pop() || targetEntry.name;
        if (targetEntry.name.toLowerCase().endsWith('.pdf')) {
          const pdfBytes = await targetEntry.file.async('uint8array');
          const text = await extractTextFromPdf(pdfBytes);
          return {
            text,
            innerFileName: cleanInnerName,
            originalFileName,
            fileSize,
            isZip: true
          };
        } else {
          const text = await targetEntry.file.async('string');
          return {
            text,
            innerFileName: cleanInnerName,
            originalFileName,
            fileSize,
            isZip: true
          };
        }
      }
    } catch (err) {
      console.warn("ZIP extraction error:", err);
    }
  }

  // 2. Handle Direct PDF Uploads
  if (lowerName.endsWith('.pdf') || file.type === 'application/pdf') {
    const text = await extractTextFromPdf(file);
    return {
      text,
      innerFileName: originalFileName,
      originalFileName,
      fileSize,
      isZip: false
    };
  }

  // 3. Handle Text Documents
  try {
    const text = await file.text();
    return {
      text,
      innerFileName: originalFileName,
      originalFileName,
      fileSize,
      isZip: false
    };
  } catch {
    return {
      text: "",
      innerFileName: originalFileName,
      originalFileName,
      fileSize,
      isZip: false
    };
  }
}
