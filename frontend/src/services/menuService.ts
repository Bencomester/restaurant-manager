import { request, extractErrorMessage } from './api';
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

const toCategorySummary = (cat: MenuCategoryDto): CategorySummary => ({
  categoryId: cat.categoryId,
  categoryName: cat.categoryName,
  image: CATEGORY_IMAGES[String(cat.categoryId)] || CATEGORY_IMAGES.default,
  itemCount: cat.items ? cat.items.length : 0,
});

/**
 * Kizárólag a backend MenuSaveDto által várt mezőket állítja össze (id és beágyazott objektumok nélkül).
 */
const buildMenuItemPayload = (itemData: Partial<MenuItemDto>) => {
  const raw = itemData as Record<string, unknown>;
  const catObj = itemData.category as { categoryId?: number; id?: number } | undefined;

  const resolvedCategoryId =
      typeof raw.categoryId === 'number'
          ? raw.categoryId
          : catObj?.categoryId ?? catObj?.id;

  const allergenIds = Array.isArray(itemData.allergens)
      ? itemData.allergens.map((a) => a.id)
      : Array.isArray(raw.allergenIds)
          ? (raw.allergenIds as number[])
          : [];

  return {
    name: itemData.name,
    price: itemData.price,
    description: itemData.description ?? '',
    img: itemData.img ?? '',
    active: itemData.active ?? true,
    ...(resolvedCategoryId !== undefined ? { categoryId: resolvedCategoryId } : {}),
    allergenIds,
  };
};

/**
 * MenuService - Étlap és kategóriák lekérése a backend REST API-ról.
 * Közvetlenül a futó Spring Boot backend /api/menu végpontjait hívja.
 */
export const menuService = {
  /**
   * Lekéri a teljes kategorizált étlapot a backendről.
   */
  async getMenu(): Promise<MenuCategoryDto[]> {
    try {
      const response = await request<MenuCategoryDto[]>('/api/menu');
      if (Array.isArray(response)) {
        return response;
      }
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
    return menu.map(toCategorySummary);
  },

  /**
   * Lekéri egy adott kategória ételeit a kategória azonosítója (ID) alapján.
   */
  async getMenuItemsByCategory(categoryId?: number | null): Promise<MenuItemDto[]> {
    const menu = await this.getMenu();
    if (categoryId === undefined || categoryId === null) {
      return menu.flatMap((cat) =>
          (cat.items || []).map((item) => ({
            ...item,
            category: item.category ?? toCategorySummary(cat),
          }))
      );
    }

    const category = menu.find((cat) => cat.categoryId === categoryId);
    if (!category || !category.items) {
      return [];
    }

    return category.items.map((item) => ({
      ...item,
      category: item.category ?? toCategorySummary(category),
    }));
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
   * Összes étel kilistázása az Admin felülethez (kategória-adatokkal kiegészítve).
   */
  async getAllMenuItems(): Promise<MenuItemDto[]> {
    const menu = await this.getMenu();
    return menu.flatMap((cat) =>
        (cat.items || []).map((item) => ({
          ...item,
          category: item.category ?? toCategorySummary(cat),
        }))
    );
  },

  /**
   * Új étel hozzáadása (POST /api/menu).
   */
  async createMenuItem(itemData: Partial<MenuItemDto>): Promise<MenuItemDto> {
    const payload = buildMenuItemPayload(itemData);
    const response = await request<MenuItemDto>('/api/menu', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (response && response.success && response.data) {
      return response.data;
    }
    if (response && typeof response === 'object' && 'id' in response) {
      return response as unknown as MenuItemDto;
    }

    throw new Error(extractErrorMessage(response, 'Nem sikerült létrehozni az új ételt.'));
  },

  /**
   * Étel adatainak frissítése (PUT /api/menu/{id}).
   */
  async updateMenuItem(id: number, itemData: Partial<MenuItemDto>): Promise<MenuItemDto> {
    const payload = buildMenuItemPayload(itemData);
    const response = await request<MenuItemDto>(`/api/menu/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (response && response.success && response.data) {
      return response.data;
    }
    if (response && typeof response === 'object' && 'id' in response) {
      return response as unknown as MenuItemDto;
    }

    throw new Error(
        extractErrorMessage(response, `Nem sikerült frissíteni a(z) ${id} azonosítójú ételt.`)
    );
  },

  /**
   * Étel aktív/inaktív állapotának átváltása a PUT /api/menu/{id} végponton keresztül.
   */
  async toggleItemStatus(itemOrId: MenuItemDto | number, active?: boolean): Promise<void> {
    if (typeof itemOrId === 'object') {
      await this.updateMenuItem(itemOrId.id, {
        ...itemOrId,
        active: !itemOrId.active,
      });
      return;
    }

    const existing = await this.getMenuItemById(itemOrId);
    if (!existing) {
      throw new Error(`Nem található a(z) ${itemOrId} azonosítójú étel.`);
    }

    await this.updateMenuItem(itemOrId, {
      ...existing,
      active: active ?? !existing.active,
    });
  },

  /**
   * Étel törlése (DELETE /api/menu/{id}).
   */
  async deleteMenuItem(id: number): Promise<void> {
    const response = await request<void>(`/api/menu/${id}`, { method: 'DELETE' });

    if (response && 'success' in response && !response.success) {
      throw new Error(extractErrorMessage(response, 'Nem sikerült törölni az ételt a szerverről.'));
    }
  },

  /**
   * Allergének kinyerése a menüből (külön /api/allergens végpont nélkül).
   */
  async getAllergens(): Promise<AllergenDto[]> {
    const menu = await this.getMenu();
    const allergenMap = new Map<number, AllergenDto>();

    for (const cat of menu) {
      for (const item of cat.items || []) {
        for (const allergen of item.allergens || []) {
          if (!allergenMap.has(allergen.id)) {
            allergenMap.set(allergen.id, allergen);
          }
        }
      }
    }

    return Array.from(allergenMap.values()).sort((a, b) => a.id - b.id);
  },
};