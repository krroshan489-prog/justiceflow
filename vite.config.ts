import path from 'path';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

// Native Node PDF Parsing Middleware via pdf-parse & JSZip
function pdfParseServerPlugin(): Plugin {
  return {
    name: 'pdf-parse-server-plugin',
    configureServer(server) {
      server.middlewares.use('/api/parse-pdf', async (req, res, next) => {
        if (req.method !== 'POST') return next();

        const chunks: Buffer[] = [];
        req.on('data', (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
        req.on('end', async () => {
          try {
            const rawBuffer = Buffer.concat(chunks);
            let pdfBuffer = rawBuffer;

            // 1. If uploaded as ZIP (magic bytes PK\x03\x04), extract inner PDF
            if (rawBuffer.length > 4 && rawBuffer[0] === 0x50 && rawBuffer[1] === 0x4b) {
              const JSZip = (await import('jszip')).default;
              const zip = await JSZip.loadAsync(rawBuffer);
              for (const [name, entry] of Object.entries(zip.files)) {
                if (!entry.dir && name.toLowerCase().endsWith('.pdf')) {
                  const u8 = await entry.async('uint8array');
                  pdfBuffer = Buffer.from(u8);
                  break;
                }
              }
            }

            // 2. Parse PDF buffer using PDFParse
            const { PDFParse } = await import('pdf-parse');
            const parser = new (PDFParse as any)(new Uint8Array(pdfBuffer));
            await parser.load();
            const textResult = await parser.getText();

            const pages = textResult.pages.map((p: any, idx: number) => {
              const pageText = (p.text || '').trim();
              return {
                pageNumber: idx + 1,
                text: pageText,
                charCount: pageText.length,
                isLikelyScanned: pageText.length < 25
              };
            });

            const fullText = textResult.text || '';
            const isScanned = fullText.trim().length < 35;
            const confidence = isScanned ? 30 : 100;

            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                success: true,
                totalPages: pages.length,
                pages,
                fullText,
                isScanned,
                confidence
              })
            );
          } catch (err) {
            console.error('[API /api/parse-pdf Server Error]:', err);
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: false, error: String(err) }));
          }
        });
      });
    }
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), pdfParseServerPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
