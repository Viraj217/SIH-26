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
} from '@/types/api';

// During development with Vite proxy, API_BASE is empty so calls
// go to the proxy which forwards to localhost:8000.
// In production, set VITE_API_BASE_URL to the deployed backend URL.
const API_BASE = import.meta.env.VITE_API_BASE_URL
  ? import.meta.env.VITE_API_BASE_URL
  : '';

async function request<T>(
  path: string,
  options?: RequestInit,
  signal?: AbortSignal,
): Promise<T> {
  const url = `${API_BASE}${path}`;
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
    throw new Error(`API ${res.status}: ${text}`);
  }

  return res.json() as Promise<T>;
}

// ── Health ───────────────────────────────────────────────────
export const getHealth = (): Promise<HealthResponse> =>
  request<HealthResponse>('/api/health');

// ── Stats ────────────────────────────────────────────────────
export const getStats = (): Promise<StatsResponse> =>
  request<StatsResponse>('/api/stats');

// ── Blueprint Spatial Parser ─────────────────────────────────
export const runBlueprint = (file: File): Promise<BlueprintResponse> => {
  const form = new FormData();
  form.append('file', file);
  return request<BlueprintResponse>('/api/blueprint', { method: 'POST', body: form });
};

// ── Document OCR ─────────────────────────────────────────────
export const runOCR = (file: File): Promise<OCRResponse> => {
  const form = new FormData();
  form.append('file', file);
  return request<OCRResponse>('/api/ocr', { method: 'POST', body: form });
};

// ── Photo / Hardware Analyzer ────────────────────────────────
export const runPhoto = (file: File, roomType: string): Promise<PhotoResponse> => {
  const form = new FormData();
  form.append('file', file);
  form.append('room_type', roomType);
  return request<PhotoResponse>('/api/photo', { method: 'POST', body: form });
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
  return request<LabComplianceResponse>('/api/lab-compliance', { method: 'POST', body: form });
};

// ── Video / EVC Inspector ─────────────────────────────────────
export const runVideo = (file: File): Promise<VideoResponse> => {
  const form = new FormData();
  form.append('file', file);
  return request<VideoResponse>('/api/video', { method: 'POST', body: form });
};

// ── Evaluators ───────────────────────────────────────────────
export const getEvaluators = (): Promise<Evaluator[]> =>
  request<Evaluator[]>('/api/evaluators');

export const matchEvaluators = (
  discipline: string,
  city: string,
): Promise<EvaluatorMatchResponse> => {
  const form = new FormData();
  form.append('discipline', discipline);
  form.append('applicant_city', city);
  return request<EvaluatorMatchResponse>('/api/match-evaluators', { method: 'POST', body: form });
};

// ── Image URL resolver ───────────────────────────────────────
// Converts backend-relative image path to full URL
export const resolveImageUrl = (path: string): string => {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  return `${API_BASE}${path}`;
};
