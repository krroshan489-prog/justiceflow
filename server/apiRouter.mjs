import { parseDocumentBuffer } from './pdfParser.mjs';
import {
  loadCasesState,
  saveCasesState,
  upsertCase,
  updateCaseById,
  deleteCaseById,
  getStorageMode,
} from './storage.mjs';

const DEFAULT_MAX_UPLOAD_BYTES = (Number(process.env.MAX_UPLOAD_MB) || 50) * 1024 * 1024;
const JSON_MAX_BYTES = 10 * 1024 * 1024;

function applyCorsHeaders(req, res) {
  const allowedOrigin = process.env.CORS_ORIGIN || '*';
  const originHeader = allowedOrigin === '*' ? '*' : req.headers.origin || allowedOrigin;
  res.setHeader('Access-Control-Allow-Origin', originHeader);
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('X-Content-Type-Options', 'nosniff');
}

function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

function readRequestBuffer(req, maxBytes) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;
    let settled = false;

    req.on('data', (chunk) => {
      if (settled) return;
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      totalBytes += buf.length;
      if (totalBytes > maxBytes) {
        settled = true;
        const err = new Error(`Payload exceeds maximum allowed limit (${Math.round(maxBytes / (1024 * 1024))} MB).`);
        err.statusCode = 413;
        reject(err);
        return;
      }
      chunks.push(buf);
    });

    req.on('end', () => {
      if (!settled) {
        settled = true;
        resolve(Buffer.concat(chunks));
      }
    });

    req.on('error', (err) => {
      if (!settled) {
        settled = true;
        reject(err);
      }
    });
  });
}

async function readJsonBody(req) {
  const raw = await readRequestBuffer(req, JSON_MAX_BYTES);
  if (raw.length === 0) {
    return {};
  }
  try {
    return JSON.parse(raw.toString('utf-8'));
  } catch {
    const err = new Error('Invalid JSON request body.');
    err.statusCode = 400;
    throw err;
  }
}

/**
 * Shared API router for both Vite dev middleware and production Node HTTP server.
 * Returns true if the request targeted /api/* and was handled, false otherwise.
 */
export async function handleApiRequest(req, res) {
  const urlObj = new URL(req.url || '/', 'http://localhost');
  const pathname = urlObj.pathname;

  if (!pathname.startsWith('/api/') && pathname !== '/api') {
    return false;
  }

  applyCorsHeaders(req, res);

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return true;
  }

  try {
    // Health check endpoint for hosting providers (Render, Railway, Docker, K8s)
    if (pathname === '/api/health' && req.method === 'GET') {
      await loadCasesState();
      sendJson(res, 200, {
        status: 'ok',
        service: 'justice-flow-backend',
        uptimeSeconds: Math.round(process.uptime()),
        storageMode: getStorageMode(),
        timestamp: new Date().toISOString(),
      });
      return true;
    }

    // Native PDF / ZIP document extraction endpoint
    if (pathname === '/api/parse-pdf' && req.method === 'POST') {
      const rawBuffer = await readRequestBuffer(req, DEFAULT_MAX_UPLOAD_BYTES);
      const parsed = await parseDocumentBuffer(rawBuffer);
      sendJson(res, 200, parsed);
      return true;
    }

    // Cases collection endpoints
    if (pathname === '/api/cases' && req.method === 'GET') {
      const state = await loadCasesState();
      sendJson(res, 200, { success: true, ...state });
      return true;
    }

    if (pathname === '/api/cases' && req.method === 'PUT') {
      const body = await readJsonBody(req);
      if (!Array.isArray(body.cases)) {
        sendJson(res, 400, { success: false, error: '`cases` must be an array.' });
        return true;
      }
      const state = await saveCasesState(body.cases, body.initialized !== false);
      sendJson(res, 200, { success: true, ...state });
      return true;
    }

    if (pathname === '/api/cases' && req.method === 'POST') {
      const body = await readJsonBody(req);
      const item = body.caseItem || body;
      if (!item || typeof item !== 'object' || !item.id) {
        sendJson(res, 400, { success: false, error: 'Valid case payload with `id` is required.' });
        return true;
      }
      const state = await upsertCase(item);
      sendJson(res, 201, { success: true, ...state });
      return true;
    }

    // Single case endpoints: /api/cases/:id
    if (pathname.startsWith('/api/cases/')) {
      const caseId = decodeURIComponent(pathname.slice('/api/cases/'.length)).trim();
      if (!caseId) {
        sendJson(res, 400, { success: false, error: 'Case ID is required.' });
        return true;
      }

      if (req.method === 'PATCH') {
        const updates = await readJsonBody(req);
        const state = await updateCaseById(caseId, updates);
        if (!state) {
          sendJson(res, 404, { success: false, error: `Case ${caseId} not found.` });
          return true;
        }
        sendJson(res, 200, { success: true, ...state });
        return true;
      }

      if (req.method === 'DELETE') {
        const state = await deleteCaseById(caseId);
        sendJson(res, 200, { success: true, ...state });
        return true;
      }
    }

    sendJson(res, 404, { success: false, error: `Unknown API route: ${req.method} ${pathname}` });
    return true;
  } catch (err) {
    const statusCode = err && typeof err.statusCode === 'number' ? err.statusCode : 500;
    if (statusCode >= 500) {
      console.error(`[API ${pathname} Error]:`, err);
    }
    sendJson(res, statusCode, {
      success: false,
      error: err instanceof Error ? err.message : String(err),
    });
    return true;
  }
}
