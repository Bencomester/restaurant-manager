import { request } from './api';
import type { RestaurantTable } from '../types/reservation';

interface BackendTableDto {
  id: number;
  number: number;
  capacity: number;
  available: boolean;
  userId?: number | null;
  username?: string | null;
}

const mapTable = (t: BackendTableDto): RestaurantTable => ({
  id: t.id,
  tableNumber: t.number,
  capacity: t.capacity,
  isAvailable: t.available,
  userId: t.userId ?? null,
  username: t.username ?? null,
});

export const reservationService = {
  async getTables(): Promise<RestaurantTable[]> {
    const response = await request<BackendTableDto[]>('/api/table', {
      method: 'GET',
    });

    if (response.success && Array.isArray(response.data)) {
      return response.data.map(mapTable);
    }

    throw new Error(response.error?.message || 'Nem sikerült betölteni az asztalokat.');
  },

  async selectTable(tableId: number): Promise<RestaurantTable> {
    const response = await request<BackendTableDto>(`/api/table/${tableId}/select`, {
      method: 'POST',
    });

    if (response.success && response.data) {
      return mapTable(response.data);
    }

    throw new Error(response.error?.message || 'Nem sikerült lefoglalni az asztalt.');
  },

  async freeTable(tableId: number): Promise<RestaurantTable> {
    const response = await request<BackendTableDto>(`/api/table/${tableId}/free`, {
      method: 'POST',
    });

    if (response.success && response.data) {
      return mapTable(response.data);
    }

    throw new Error(response.error?.message || 'Nem sikerült felszabadítani az asztalt.');
  },
};