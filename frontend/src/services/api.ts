import type { ApiResponse } from '../types/menu';

/**
 * Alap API kliens a backend REST végpontok hívásához.
 * Fejlesztői környezetben a Vite proxy automatikusan a backendre (http://localhost:8080) irányítja a '/api' kéréseket.
 */
const BASE_URL = '';

export class ApiHttpError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiHttpError';
    this.status = status;
    this.code = code;
  }
}

export async function request<T>(endpoint: string, options?: RequestInit): Promise<ApiResponse<T>> {
  const url = `${BASE_URL}${endpoint}`;
  const response = await fetch(url, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
      ...options?.headers,
    },
  });

  const text = await response.text();
  let parsed: ApiResponse<T> | null = null;

  if (text) {
    try {
      parsed = JSON.parse(text) as ApiResponse<T>;
    } catch {
      parsed = null;
    }
  }

  if (!response.ok) {
    const message =
        parsed?.error?.message || `HTTP hiba! Státusz: ${response.status} (${response.statusText})`;
    throw new ApiHttpError(message, response.status, parsed?.error?.code);
  }

  if (!parsed) {
    return { success: true, data: null, error: null };
  }

  return parsed;
}

export function extractErrorMessage(response: unknown, fallback: string): string {
  if (typeof response === 'object' && response !== null) {
    const r = response as { error?: { message?: unknown }; message?: unknown };
    if (typeof r.error?.message === 'string' && r.error.message.trim()) {
      return r.error.message;
    }
    if (typeof r.message === 'string' && r.message.trim()) {
      return r.message;
    }
  }
  return fallback;
}