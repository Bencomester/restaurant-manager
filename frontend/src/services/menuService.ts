import { request } from './api';
import type { MenuCategoryDto, MenuItemDto, CategorySummary, AllergenDto } from '../types/menu';

/**
 * Reprezentatív kategóriaképek a kör alakú kategóriaválasztóhoz.
 * Mivel a backend adatbázisban a kategóriáknak jelenleg csak neve és azonosítója van,
 * a vizuális megjelenítéshez kategória-ID alapján társítunk borítóképet.
 */
export const CATEGORY_IMAGES: Record<string, string> = {
  '1': 'https://images.unsplash.com/photo-1541544741938-0af808871cc0?auto=format&fit=crop&w=400&q=80', // Előételek
  '2': 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=400&q=80', // Főételek
  '3': 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=400&q=80', // Desszertek
  '4': 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=400&q=80', // Italok
  default: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=400&q=80',
};

/**
 * MenuService - Étlap és kategóriák lekérése a backend REST API-ról.
 * 
 * Közvetlenül a futó Spring Boot backend /api/menu végpontjait hívja.
 */
export const menuService = {
  /**
   * Lekéri a teljes kategorizált étlapot a backendről.
   */
  async getMenu(): Promise<MenuCategoryDto[]> {
    try {
      const response = await request<MenuCategoryDto[]>('/api/menu');
      if (response && response.success && Array.isArray(response.data)) {
        return response.data;
      }
      return [];
    } catch (error) {
      console.error('[menuService] Nem sikerült lekérni a menüt a backendről:', error);
      throw error;
    }
  },

  /**
   * Lekéri az összes kategóriát (összesítő lista képekkel és tételszámmal).
   */
  async getCategories(): Promise<CategorySummary[]> {
    const menu = await this.getMenu();
    return menu.map((cat) => ({
      categoryId: cat.categoryId,
      categoryName: cat.categoryName,
      image: CATEGORY_IMAGES[String(cat.categoryId)] || CATEGORY_IMAGES.default,
      itemCount: cat.items ? cat.items.length : 0,
    }));
  },

  /**
   * Lekéri egy adott kategória ételeit a kategória azonosítója (ID) alapján.
   */
  async getMenuItemsByCategory(categoryId: number): Promise<MenuItemDto[]> {
    const menu = await this.getMenu();
    const category = menu.find((cat) => cat.categoryId === categoryId);
    return category && category.items ? category.items : [];
  },

  /**
   * Egyetlen étel adatainak lekérése azonosító (ID) alapján a /api/menu/{id} végpontról.
   */
  async getMenuItemById(id: number): Promise<MenuItemDto | undefined> {
    try {
      const response = await request<MenuItemDto>(`/api/menu/${id}`);
      if (response && response.success && response.data) {
        return response.data;
      }
    } catch {
      // Fallback a teljes menüből való keresésre
      const menu = await this.getMenu();
      for (const cat of menu) {
        const item = cat.items?.find((i) => i.id === id);
        if (item) return item;
      }
    }
    return undefined;
  },

  /**
   * Kiemelt / ajánlott ételek lekérése (Hero szekcióhoz vagy Séf ajánlatához).
   */
  async getFeaturedItems(): Promise<MenuItemDto[]> {
    const menu = await this.getMenu();
    const allItems = menu.flatMap((cat) => cat.items || []);
    const activeItems = allItems.filter((item) => item.active);
    return activeItems.length > 0 ? activeItems.slice(0, 3) : allItems.slice(0, 3);
  },

  /**
   * Összes étel kilistázása az Admin felülethez.
   */
  async getAllMenuItems(): Promise<MenuItemDto[]> {
    const menu = await this.getMenu();
    return menu.flatMap((cat) => cat.items || []);
  },

  /**
   * Új étel hozzáadása (POST /api/menu).
   */
  async createMenuItem(itemData: Partial<MenuItemDto>): Promise<MenuItemDto> {
    const response = await request<MenuItemDto>('/api/menu', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(itemData),
    });

    if (response && response.success && response.data) {
      return response.data;
    }
    throw new Error('Nem sikerült létrehozni az új ételt.');
  },

  /**
   * Étel adatainak frissítése (PUT /api/menu/{id}).
   */
  async updateMenuItem(id: number, itemData: Partial<MenuItemDto>): Promise<MenuItemDto> {
    const response = await request<MenuItemDto>(`/api/menu/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(itemData),
    });

    if (response && response.success && response.data) {
      return response.data;
    }
    throw new Error(`Nem sikerült frissíteni a(z) ${id} azonosítójú ételt.`);
  },

  /**
   * Étel aktív/inaktív állapotának átváltása (PATCH /api/menu/{id}/status).
   */
  async toggleItemStatus(id: number, active: boolean): Promise<void> {
    await request(`/api/menu/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ active }),
    });
  },

  /**
   * Étel törlése (DELETE /api/menu/{id}).
   */
  async deleteMenuItem(id: number): Promise<void> {
    await request(`/api/menu/${id}`, { method: 'DELETE' });
  },

  /**
   * Allergének lekérése az Admin formhoz (/api/allergens).
   */
  async getAllergens(): Promise<AllergenDto[]> {
    try {
      const response = await request<AllergenDto[]>('/api/allergens');
      if (response && response.success && Array.isArray(response.data)) {
        return response.data;
      }
    } catch {
      console.warn('[menuService] Allergének nem érhetők el a backendről.');
    }
    return [];
  },
};
