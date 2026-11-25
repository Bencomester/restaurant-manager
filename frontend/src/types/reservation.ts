/**
 * Egyszerű asztal típus az éttermi alaprajzhoz és foglaláshoz.
 * A backendnek csupán ezt a minimális JSON struktúrát kell tárolnia és visszaadnia.
 */
export interface RestaurantTable {
  id: number;
  tableNumber: number;
  capacity: number;
  isAvailable: boolean;
  userId?: number | null;
  username?: string | null;
}

/**
 * Asztalfoglalási kérelem típusa (POST kérés a backend felé).
 * Minimális adatmodell: csak az asztal azonosítója szükséges,
 * a felhasználó a session cookie-ból jön, és a foglalás a fizetésig él.
 */
export interface ReservationRequest {
  tableId: number;
}

/**
 * Sikeres foglalás válaszobjektuma a visszaigazoló nézethez.
 */
export interface ReservationResponse {
  reservationId: string;
  tableNumber: number;
  status: 'CONFIRMED' | 'PENDING';
  message?: string;
}
