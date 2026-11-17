import { request } from './api';
import type { OrderCreateDto, OrderDto } from '../types/order';

/**
 * Rendeléskezelő szolgáltatás (OrderService).
 * Kommunikál a Spring Boot backend `/api/order` REST végpontjával.
 */
export const orderService = {
  /**
   * Új rendelés létrehozása és leadása.
   * 
   * @param orderData A rendelés adatai (userId, tableId, note, items)
   * @returns A rögzített rendelés (OrderDto) adatai
   */
  async createOrder(orderData: OrderCreateDto): Promise<OrderDto> {
    try {
      const response = await request<OrderDto>('/api/order', {
        method: 'POST',
        body: JSON.stringify(orderData),
      });

      // A backend ResponseBodyAdvice Response<T> formátumba csomagolja a választ: { success, data, error, timestamp }
      if (response && response.success && response.data) {
        return response.data;
      }

      // Ha esetleg közvetlenül nyers OrderDto objektum érkezne
      if (response && typeof response === 'object' && 'id' in response) {
        return response as unknown as OrderDto;
      }

      throw new Error(response?.error?.message || 'A rendelés mentése sikertelen volt.');
    } catch (error) {
      console.error('[orderService] Hiba történt a rendelés leadásakor:', error);
      throw error;
    }
  },

  /**
   * Rendelés lekérése azonosító alapján.
   */
  async getOrderById(id: number): Promise<OrderDto> {
    try {
      const response = await request<OrderDto>(`/api/order/${id}`);
      if (response && response.success && response.data) {
        return response.data;
      }
      if (response && typeof response === 'object' && 'id' in response) {
        return response as unknown as OrderDto;
      }
      throw new Error(response?.error?.message || 'A rendelés nem található.');
    } catch (error) {
      console.error(`[orderService] Nem sikerült lekérni a(z) ${id} azonosítójú rendelést:`, error);
      throw error;
    }
  },

  /**
   * Összes rendelés lekérése (adminisztrációs / felszolgálói felülethez).
   */
  async getAllOrders(): Promise<OrderDto[]> {
    try {
      const response = await request<OrderDto[]>('/api/order/all');
      if (response && response.success && Array.isArray(response.data)) {
        return response.data;
      }
      if (Array.isArray(response)) {
        return response as unknown as OrderDto[];
      }
      return [];
    } catch (error) {
      console.error('[orderService] Nem sikerült lekérni a rendeléseket:', error);
      throw error;
    }
  },
};
