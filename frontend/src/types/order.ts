/**
 * Rendeléshez kapcsolódó TypeScript típusdefiníciók.
 * Pontosan illeszkednek a Spring Boot backend OrderCreateDto és OrderDto osztályaihoz.
 */

export interface OrderItemCreateDto {
  menuId: number;
  amount: number;
}

export interface OrderCreateDto {
  /** A rendelést leadó felhasználó azonosítója (alapértelmezett vendég: 1) */
  userId: number;
  /** A kiválasztott éttermi asztal azonosítója (1-10) */
  tableId: number | null;
  /** Opcionális megjegyzés a rendeléshez (pl. allergiák, egyedi kérés) */
  note?: string;
  /** A kosárban lévő tételek listája (menuId és amount) */
  items: OrderItemCreateDto[];
}

export interface OrderItemDto {
  id: number;
  menuId: number;
  menuName?: string;
  amount: number;
  price: number;
}

export interface OrderDto {
  id: number;
  userId: number;
  userName?: string;
  tableId?: number | null;
  tableNumber?: number | null;
  status: string;
  note?: string;
  totalPrice: number;
  items: OrderItemDto[];
  createdAt?: string;
}
