/**
 * Felhasználó- és hitelesítés-kezeléshez tartozó típusdefiníciók.
 * Pontosan illeszkednek a Spring Boot backend UserDto, LoginDto és UserSaveDto osztályaihoz.
 */

export type UserRole = 'ADMIN' | 'GUEST' | 'WAITER' | 'COOK';

export interface UserDto {
  id: number;
  username: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  tableId?: number | null;
  tableNumber?: number | null;
}

export interface LoginDto {
  username: string;
  password: string;
}

export interface RegisterDto {
  username: string;
  name: string;
  email: string;
  phone?: string;
  password: string;
}
