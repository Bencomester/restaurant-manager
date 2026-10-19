import { request } from './api';
import type { MenuCategoryDto, MenuItemDto, CategorySummary } from '../types/menu';
import { MOCK_MENU_DATA, CATEGORY_IMAGES } from './mockMenuData';

/**
 * MenuService - Étlap és kategóriák kezelése.
 * 
 * Automatikusan a backend /api/menu végpontját hívja.
 * Amennyiben a backend még nem fut, hálózati hiba történik, vagy a backend még
 * az üres listát adja vissza (TODO állapot a Spring Boot service-ben),
 * elegánsan a feltöltött mintaadatokkal (dummy) válaszol.
 */
export const menuService = {
  /**
   * Lekéri a teljes kategorizált étlapot (összes kategória a hozzájuk tartozó ételekkel).
   */
  async getMenu(): Promise<MenuCategoryDto[]> {
    try {
      const response = await request<MenuCategoryDto[]>('/api/menu');
      
      // Ha a backend sikeres választ ad ÉS van benne adat (már implementálva van a getCategorizedMenu)
      if (response && response.success && response.data && response.data.length > 0) {
        return response.data;
      }

      console.info(
        '[menuService] A backend válasz üres (vagy még nincs implementálva). Dummy mintaadatok használata.'
      );
      return MOCK_MENU_DATA;
    } catch (error) {
      console.warn(
        '[menuService] Nem sikerült elérni a backend /api/menu végpontot, fallback dummy adatok használata:',
        error
      );
      return MOCK_MENU_DATA;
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
    return category ? category.items : [];
  },

  /**
   * Egyetlen étel adatainak lekérése azonosító (ID) alapján.
   */
  async getMenuItemById(id: number): Promise<MenuItemDto | undefined> {
    const menu = await this.getMenu();
    for (const cat of menu) {
      const item = cat.items.find((i) => i.id === id);
      if (item) return item;
    }
    return undefined;
  },

  /**
   * Kiemelt / ajánlott ételek lekérése (pl. Hero szekcióhoz vagy Séf ajánlatához).
   */
  async getFeaturedItems(): Promise<MenuItemDto[]> {
    const menu = await this.getMenu();
    const allItems = menu.flatMap((cat) => cat.items);
    // Visszaad pár népszerű tételt (pl. Hamburger, Bruschetta, Somlói Galuska)
    return allItems.filter((item) => [1, 3, 5].includes(item.id));
  },
};
