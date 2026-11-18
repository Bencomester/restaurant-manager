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
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...options?.headers,
    },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`HTTP hiba! Státusz: ${response.status} (${response.statusText})`);
  }

  return response.json();
}
