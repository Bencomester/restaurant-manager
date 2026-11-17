/**
 * Egyszerű asztal típus az éttermi alaprajzhoz és foglaláshoz.
 * A backendnek csupán ezt a minimális JSON struktúrát kell tárolnia és visszaadnia.
 */
export interface RestaurantTable {
  id: number;
  tableNumber: number;
  capacity: number; // Férőhely: 2, 4, 6 vagy 8 fő
  isAvailable: boolean; // Szabad (true) vagy már foglalt az adott idősávban (false)
}

/**
 * Asztalfoglalási kérelem típusa (POST kérés a backend felé).
 * Minimális adatmodell: csak az asztal és a választott időpont szükséges.
 */
export interface ReservationRequest {
  tableId: number;
  reservationDate: string; // Formátum: YYYY-MM-DD
  reservationTime: string; // Formátum: HH:mm (pl. 18:00)
}

/**
 * Sikeres foglalás válaszobjektuma a visszaigazoló nézethez.
 */
export interface ReservationResponse {
  reservationId: string;
  tableNumber: number;
  reservationDate: string;
  reservationTime: string;
  status: 'CONFIRMED' | 'PENDING';
}
