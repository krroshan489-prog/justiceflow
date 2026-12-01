import { CaseData } from './priorityEngine';

const RAW_API_BASE = (import.meta.env?.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');

export function getApiUrl(endpoint: string): string {
  const normalized = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return RAW_API_BASE ? `${RAW_API_BASE}${normalized}` : normalized;
}

async function fetchJsonSafe<T>(endpoint: string, options?: RequestInit): Promise<T | null> {
  if (typeof window === 'undefined' || typeof window.fetch !== 'function') {
    return null;
  }
  try {
    const resp = await fetch(getApiUrl(endpoint), options);
    const contentType = resp.headers.get('content-type') || '';
    if (!resp.ok || !contentType.includes('application/json')) {
      return null;
    }
    return (await resp.json()) as T;
  } catch {
    return null;
  }
}

export interface BackendCasesResponse {
  success: boolean;
  initialized: boolean;
  updatedAt: string | null;
  cases: CaseData[];
  storageMode?: string;
}

export async function fetchCasesFromBackend(): Promise<BackendCasesResponse | null> {
  return fetchJsonSafe<BackendCasesResponse>('/api/cases', { method: 'GET' });
}

export async function syncCasesToBackend(cases: CaseData[], initialized = true): Promise<void> {
  await fetchJsonSafe('/api/cases', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cases, initialized }),
  });
}

export async function upsertCaseInBackend(caseItem: CaseData): Promise<void> {
  await fetchJsonSafe('/api/cases', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ caseItem }),
  });
}

export async function updateCaseInBackend(id: string, updates: Partial<CaseData>): Promise<void> {
  await fetchJsonSafe(`/api/cases/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
}

export async function deleteCaseInBackend(id: string): Promise<void> {
  await fetchJsonSafe(`/api/cases/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
