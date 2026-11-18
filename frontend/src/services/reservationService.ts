import { request } from './api';
import type {
  RestaurantTable,
  ReservationRequest,
  ReservationResponse,
} from '../types/reservation';

/**
 * Élethű 10 asztalos mintalista a generált 3D építészeti látványtervhez:
 * - 2 fős asztalok: 1, 2
 * - 4 fős asztalok: 3, 4, 5, 6
 * - 6 fős asztalok: 7, 8
 * - 8 fős asztalok: 9, 10
 */
const DEFAULT_TABLES: RestaurantTable[] = [
  { id: 1, tableNumber: 1, capacity: 2, isAvailable: true }, // 2 fős kerek asztal (bal fent)
  { id: 2, tableNumber: 2, capacity: 2, isAvailable: false }, // 2 fős kerek asztal (bal közép - foglalt)
  { id: 3, tableNumber: 3, capacity: 4, isAvailable: true }, // 4 fős asztal (bal alsó-közép)
  { id: 4, tableNumber: 4, capacity: 4, isAvailable: true }, // 4 fős asztal (bal lent)
  { id: 5, tableNumber: 5, capacity: 4, isAvailable: true }, // 4 fős kerek asztal (közép fent)
  { id: 6, tableNumber: 6, capacity: 4, isAvailable: false }, // 4 fős kerek asztal (közép - foglalt)
  { id: 7, tableNumber: 7, capacity: 6, isAvailable: true }, // 6 fős téglalap asztal (közép lent)
  { id: 8, tableNumber: 8, capacity: 6, isAvailable: true }, // 6 fős téglalap asztal (jobb fent)
  { id: 9, tableNumber: 9, capacity: 8, isAvailable: true }, // 8 fős nagy asztal (jobb közép)
  { id: 10, tableNumber: 10, capacity: 8, isAvailable: true }, // 8 fős nagy asztal (jobb lent)
];

export const reservationService = {
  /**
   * Lekéri az asztalok aktuális listáját és foglaltsági állapotát.
   * Kezeli a natív Spring Boot listát [...] és a { success, data } csomagolt választ is,
   * valamint automatikusan illeszti a mezőneveket (number/tableNumber, available/isAvailable).
   */
  async getTables(): Promise<RestaurantTable[]> {
    try {
      const response = await request<any>('/api/tables');
      const rawList = Array.isArray(response)
        ? response
        : response && response.success && Array.isArray(response.data)
        ? response.data
        : null;

      if (rawList) {
        return rawList.map((t: any) => ({
          id: t.id,
          tableNumber: t.tableNumber ?? t.number,
          capacity: t.capacity,
          isAvailable: t.isAvailable ?? t.available ?? true,
        }));
      }
      return DEFAULT_TABLES;
    } catch {
      // Backend végpont hiányában a minimális mintaadatokkal működik a felület
      return DEFAULT_TABLES;
    }
  },

  /**
   * Elküldi az asztalfoglalást a backend felé (csak a tableId-t küldve,
   * a felhasználót a backend a session cookie-ból azonosítja).
   * Amíg a backend /api/reservations nincs kész, szimulált sikeres válasszal tér vissza.
   */
  async createReservation(
    data: ReservationRequest
  ): Promise<ReservationResponse> {
    try {
      const response = await request<any>('/api/reservations', {
        method: 'POST',
        body: JSON.stringify(data),
      });

      const resData = response && response.success && response.data ? response.data : response;
      if (resData && (resData.reservationId || resData.tableNumber || resData.status)) {
        return {
          reservationId: String(resData.reservationId ?? `FLV-${data.tableId}`),
          tableNumber: resData.tableNumber ?? resData.number ?? data.tableId,
          status: resData.status ?? 'CONFIRMED',
          message: resData.message ?? 'Az asztal lefoglalva a fizetésig.',
        };
      }
    } catch {
      // Szimulált backend válasz felület-teszteléshez
    }

    // Szimulált azonosító és visszaigazoló objektum
    const randomId = Math.floor(1000 + Math.random() * 9000);
    return {
      reservationId: `FLV-${randomId}`,
      tableNumber: data.tableId,
      status: 'CONFIRMED',
      message: 'Az asztal lefoglalva a fizetésig.',
    };
  },
};
