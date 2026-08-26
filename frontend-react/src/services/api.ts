// ─────────────────────────────────────────────────────────────
// Centralized API Service Layer
// All backend communication flows through here.
// VITE_API_BASE_URL controls the base — empty string uses Vite proxy.
// ─────────────────────────────────────────────────────────────
import type {
  HealthResponse,
  StatsResponse,
  BlueprintResponse,
  OCRResponse,
  PhotoResponse,
  LabComplianceResponse,
  VideoResponse,
  Evaluator,
  EvaluatorMatchResponse,
  RagSearchResponse,
  InstituteEvaluationPayload,
  InstituteEvaluationResponse,
} from '@/types/api';

// Main Backend Base URL (VITE_API_BASE_URL or Vite proxy)
const MAIN_API_BASE = import.meta.env.VITE_API_BASE_URL
  ? import.meta.env.VITE_API_BASE_URL
  : 'http://127.0.0.1:8001';

// RAG Engine Base URL (VITE_RAG_API_URL or http://127.0.0.1:8000)
const RAG_API_BASE = import.meta.env.VITE_RAG_API_URL
  ? import.meta.env.VITE_RAG_API_URL
  : 'http://127.0.0.1:8000';

async function mainRequest<T>(
  path: string,
  options?: RequestInit,
  signal?: AbortSignal,
): Promise<T> {
  const url = `${MAIN_API_BASE}${path}`;
  const res = await fetch(url, {
    ...options,
    signal,
    headers: {
      // Do not set Content-Type for FormData — browser sets it with boundary
      ...(options?.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...options?.headers,
    },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => 'Unknown error');
    throw new Error(`Main API ${res.status}: ${text}`);
  }

  return res.json() as Promise<T>;
}

async function ragRequest<T>(
  path: string,
  options?: RequestInit,
  signal?: AbortSignal,
): Promise<T> {
  const url = `${RAG_API_BASE}${path}`;
  const res = await fetch(url, {
    ...options,
    signal,
    headers: {
      ...(options?.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...options?.headers,
    },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => 'Unknown error');
    throw new Error(`RAG API ${res.status}: ${text}`);
  }

  return res.json() as Promise<T>;
}

// ── Health ───────────────────────────────────────────────────
export const getHealth = (): Promise<HealthResponse> =>
  mainRequest<HealthResponse>('/api/health');

// ── Stats ────────────────────────────────────────────────────
export const getStats = (): Promise<StatsResponse> =>
  mainRequest<StatsResponse>('/api/stats');

// ── Blueprint Spatial Parser ─────────────────────────────────
export const runBlueprint = (file: File): Promise<BlueprintResponse> => {
  const form = new FormData();
  form.append('file', file);
  return mainRequest<BlueprintResponse>('/api/blueprint', { method: 'POST', body: form });
};

// ── Document OCR ─────────────────────────────────────────────
export const runOCR = (file: File): Promise<OCRResponse> => {
  const form = new FormData();
  form.append('file', file);
  return mainRequest<OCRResponse>('/api/ocr', { method: 'POST', body: form });
};

// ── Photo / Hardware Analyzer ────────────────────────────────
export const runPhoto = (file: File, roomType: string): Promise<PhotoResponse> => {
  const form = new FormData();
  form.append('file', file);
  form.append('room_type', roomType);
  return mainRequest<PhotoResponse>('/api/photo', { method: 'POST', body: form });
};

// ── Unified Lab Compliance ───────────────────────────────────
export const runLabCompliance = (
  blueprint: File,
  photo: File,
  roomType: string,
): Promise<LabComplianceResponse> => {
  const form = new FormData();
  form.append('blueprint', blueprint);
  form.append('photo', photo);
  form.append('room_type', roomType);
  return mainRequest<LabComplianceResponse>('/api/lab-compliance', { method: 'POST', body: form });
};

// ── Video / EVC Inspector ─────────────────────────────────────
export const runVideo = (file: File): Promise<VideoResponse> => {
  const form = new FormData();
  form.append('file', file);
  return mainRequest<VideoResponse>('/api/video', { method: 'POST', body: form });
};

// ── Evaluators ───────────────────────────────────────────────
export const getEvaluators = (): Promise<Evaluator[]> =>
  mainRequest<Evaluator[]>('/api/evaluators');

export const matchEvaluators = (
  discipline: string,
  city: string,
): Promise<EvaluatorMatchResponse> => {
  const form = new FormData();
  form.append('discipline', discipline);
  form.append('applicant_city', city);
  return mainRequest<EvaluatorMatchResponse>('/api/match-evaluators', { method: 'POST', body: form });
};

// ── Image URL resolver ───────────────────────────────────────
// Converts backend-relative image path to full URL
export const resolveImageUrl = (path: string): string => {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  return `${MAIN_API_BASE}${path}`;
};

// ── AICTE RAG Search ─────────────────────────────────────────
export const searchRag = (question: string): Promise<RagSearchResponse> =>
  ragRequest<RagSearchResponse>('/search', {
    method: 'POST',
    body: JSON.stringify({ question }),
  });

// ── Institute Compliance Evaluation ─────────────────────────
export const evaluateInstitute = (
  payload: InstituteEvaluationPayload,
): Promise<InstituteEvaluationResponse> =>
  ragRequest<InstituteEvaluationResponse>('/evaluate', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

// ── RAG Backend Health ───────────────────────────────────────
export const checkRagHealth = (): Promise<{ status: string; engine?: string }> =>
  ragRequest<{ status: string; engine?: string }>('/');


