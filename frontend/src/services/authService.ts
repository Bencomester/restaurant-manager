import { request } from './api';
import type { LoginDto, RegisterDto, UserDto } from '../types/auth';

const STORAGE_KEY = 'flavoria_auth_user';

/**
 * Felhasználó- és hitelesítés-szolgáltatás (AuthService).
 * Kommunikál a Spring Boot backend `/api/user` végpontjaival.
 */
export const authService = {
  /**
   * Bejelentkezés felhasználónév és jelszó megadásával.
   */
  async login(credentials: LoginDto): Promise<UserDto> {
    try {
      const response = await request<UserDto>('/api/user/login', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify(credentials),
      });

      let user: UserDto | null = null;
      if (response && response.success && response.data) {
        user = response.data;
      } else if (response && typeof response === 'object' && 'id' in response) {
        user = response as unknown as UserDto;
      }

      if (user) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
        return user;
      }

      throw new Error(response?.error?.message || 'Helytelen felhasználónév vagy jelszó.');
    } catch (error) {
      console.error('[authService] Bejelentkezési hiba:', error);
      throw error;
    }
  },

  /**
   * Új vendég regisztrációja.
   */
  async register(data: RegisterDto): Promise<UserDto> {
    try {
      const response = await request<UserDto>('/api/user/register', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify(data),
      });

      let user: UserDto | null = null;
      if (response && response.success && response.data) {
        user = response.data;
      } else if (response && typeof response === 'object' && 'id' in response) {
        user = response as unknown as UserDto;
      }

      if (user) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
        return user;
      }

      throw new Error(response?.error?.message || 'A regisztráció sikertelen volt.');
    } catch (error) {
      console.error('[authService] Regisztrációs hiba:', error);
      throw error;
    }
  },

  /**
   * Kijelentkezés a rendszerből.
   */
  async logout(): Promise<void> {
    try {
      await request<void>('/api/user/logout', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'X-Requested-With': 'XMLHttpRequest',
        },
      });
    } catch (error) {
      console.warn('[authService] Kijelentkezési hívás sikertelen vagy már lejárt munkamenet:', error);
    } finally {
      localStorage.removeItem(STORAGE_KEY);
    }
  },

  /**
   * Az aktuálisan bejelentkezett felhasználó lekérése a backendről.
   * Csak akkor hívja a backendet, ha van helyi munkamenet, így soha nem dob fel
   * kéretlen HTTP Basic Auth promptot vendég látogatók esetén.
   */
  async getCurrentUser(): Promise<UserDto | null> {
    const cached = this.getCachedUser();
    if (!cached) {
      return null;
    }

    try {
      const response = await request<UserDto>('/api/user/me', {
        method: 'GET',
        credentials: 'include',
        headers: {
          'X-Requested-With': 'XMLHttpRequest',
        },
      });

      if (response && response.success && response.data) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(response.data));
        return response.data;
      }
      if (response && typeof response === 'object' && 'id' in response) {
        const u = response as unknown as UserDto;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
        return u;
      }
      return null;
    } catch {
      return cached;
    }
  },

  /**
   * Helyi tárolóban mentett felhasználói adatok beolvasása.
   */
  getCachedUser(): UserDto | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
};
