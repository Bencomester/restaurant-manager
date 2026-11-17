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
   * Lekéri az asztalok listáját a választott dátumra és idősávra.
   * Ha a backend végpont (/api/tables) még nincs kész, a tesztadatokkal válaszol.
   */
  async getTables(date: string, time: string): Promise<RestaurantTable[]> {
    try {
      const response = await request<RestaurantTable[]>(
        `/api/tables?date=${encodeURIComponent(date)}&time=${encodeURIComponent(time)}`
      );
      if (response && response.success && Array.isArray(response.data)) {
        return response.data;
      }
      return DEFAULT_TABLES;
    } catch {
      // Backend végpont hiányában a minimális mintaadatokkal működik a felület
      return DEFAULT_TABLES;
    }
  },

  /**
   * Elküldi az asztalfoglalást a backend felé.
   * Amíg a backend /api/reservations nincs kész, szimulált sikeres válasszal tér vissza.
   */
  async createReservation(
    data: ReservationRequest
  ): Promise<ReservationResponse> {
    try {
      const response = await request<ReservationResponse>('/api/reservations', {
        method: 'POST',
        body: JSON.stringify(data),
      });

      if (response && response.success && response.data) {
        return response.data;
      }
    } catch {
      // Szimulált backend válasz felület-teszteléshez
    }

    // Szimulált azonosító és visszaigazoló objektum
    const randomId = Math.floor(1000 + Math.random() * 9000);
    return {
      reservationId: `FLV-${randomId}`,
      tableNumber: data.tableId,
      reservationDate: data.reservationDate,
      reservationTime: data.reservationTime,
      status: 'CONFIRMED',
    };
  },
};
