import type { ApiResponse } from '../types/menu';

/**
 * Alap API kliens a backend REST végpontok hívásához.
 * Fejlesztői környezetben a Vite proxy automatikusan a backendre (http://localhost:8080) irányítja a '/api' kéréseket.
 */
const BASE_URL = '';

export async function request<T>(endpoint: string, options?: RequestInit): Promise<ApiResponse<T>> {
  const url = `${BASE_URL}${endpoint}`;
  const response = await fetch(url, {
    credentials: 'include',
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...options?.headers,
    },
  });

  const text = await response.text();
  let parsed: unknown = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = text;
    }
  }

  // Ha a szerver már ApiResponse formátumban válaszolt ({ success, data, ... }), közvetlenül visszaadjuk
  if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'success' in parsed &&
      'data' in parsed
  ) {
    return parsed as ApiResponse<T>;
  }

  if (!response.ok) {
    const errObj =
        typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, unknown>) : null;
    const message =
        (errObj?.message as string) ||
        (errObj?.error as string) ||
        (typeof parsed === 'string' && parsed) ||
        `HTTP hiba! Státusz: ${response.status}`;

    return {
      success: false,
      data: null,
      error: message,
      message,
      timestamp: new Date().toISOString(),
    } as unknown as ApiResponse<T>;
  }

  // Üres törzsű sikeres válaszokhoz (pl. DELETE /api/menu/{id})
  return {
    success: true,
    data: parsed as T,
    timestamp: new Date().toISOString(),
  } as unknown as ApiResponse<T>;
}

export function extractErrorMessage(response: unknown, fallback: string): string {
  if (!response) return fallback;
  if (typeof response === 'string') return response;

  if (typeof response === 'object') {
    const obj = response as Record<string, unknown>;

    if (typeof obj.error === 'string' && obj.error.trim()) {
      return obj.error;
    }

    if (typeof obj.error === 'object' && obj.error !== null) {
      const errObj = obj.error as Record<string, unknown>;
      if (typeof errObj.message === 'string' && errObj.message.trim()) {
        return errObj.message;
      }
      if (typeof errObj.detail === 'string' && errObj.detail.trim()) {
        return errObj.detail;
      }
    }

    if (typeof obj.message === 'string' && obj.message.trim()) {
      return obj.message;
    }
  }

  return fallback;
}