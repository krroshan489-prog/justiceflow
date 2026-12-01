import fs from 'node:fs/promises';
import path from 'node:path';

const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(process.cwd(), 'data'));
const CASES_FILE = path.join(DATA_DIR, 'cases.json');

// In-memory fallback so read-only serverless filesystems never crash
let memoryState = {
  initialized: false,
  updatedAt: null,
  cases: [],
};
let storageMode = 'file-json';
let writeQueue = Promise.resolve();

/**
 * Ensures data directory exists and loads persisted cases state.
 * Falls back transparently to in-memory storage if filesystem writes fail.
 */
export async function loadCasesState() {
  try {
    const raw = await fs.readFile(CASES_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.cases)) {
      memoryState = {
        initialized: Boolean(parsed.initialized),
        updatedAt: parsed.updatedAt || null,
        cases: parsed.cases,
      };
      storageMode = 'file-json';
      return { ...memoryState, storageMode };
    }
  } catch (err) {
    if (err && err.code !== 'ENOENT') {
      console.warn('[Storage] Unable to read cases.json, using memory state:', err.message);
      storageMode = 'memory-fallback';
    }
  }
  return { ...memoryState, storageMode };
}

/**
 * Persists the cases array atomically using queued writes and temp-file rename.
 */
export async function saveCasesState(cases, initialized = true) {
  const nextState = {
    initialized: Boolean(initialized),
    updatedAt: new Date().toISOString(),
    cases: Array.isArray(cases) ? cases : [],
  };
  memoryState = nextState;

  writeQueue = writeQueue
    .then(async () => {
      try {
        await fs.mkdir(DATA_DIR, { recursive: true });
        const tmpFile = `${CASES_FILE}.${process.pid}.${Date.now()}.tmp`;
        await fs.writeFile(tmpFile, JSON.stringify(nextState, null, 2), 'utf-8');
        await fs.rename(tmpFile, CASES_FILE);
        storageMode = 'file-json';
      } catch (err) {
        console.warn('[Storage] File write failed, keeping in-memory state:', err.message);
        storageMode = 'memory-fallback';
      }
    })
    .catch(() => {});

  await writeQueue;
  return { ...memoryState, storageMode };
}

export async function upsertCase(caseData) {
  const state = await loadCasesState();
  const filtered = state.cases.filter(
    (c) => c.id !== caseData.id && (!caseData.caseNo || c.caseNo !== caseData.caseNo)
  );
  const updated = [caseData, ...filtered];
  return saveCasesState(updated, true);
}

export async function updateCaseById(id, updates) {
  const state = await loadCasesState();
  let found = false;
  const updated = state.cases.map((c) => {
    if (c.id === id) {
      found = true;
      return { ...c, ...updates, id: c.id };
    }
    return c;
  });

  if (!found) {
    return null;
  }
  return saveCasesState(updated, true);
}

export async function deleteCaseById(id) {
  const state = await loadCasesState();
  const updated = state.cases.filter((c) => c.id !== id);
  return saveCasesState(updated, true);
}

export function getStorageMode() {
  return storageMode;
}
