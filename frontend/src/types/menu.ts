/**
 * DTO típusok a backend /api/menu végpontjához és az éttermi menühöz.
 * Pontosan illeszkedik a backend MenuResponseDto és AllergenDto osztályaihoz.
 */

export interface AllergenDto {
  id: number;
  name: string;
}

export interface MenuItemDto {
  id: number;
  name: string;
  price: number;
  description: string;
  img?: string;
  category?: CategorySummary;
  active: boolean;
  allergens: AllergenDto[];
}

export interface MenuCategoryDto {
  categoryId: number;
  categoryName: string;
  items: MenuItemDto[];
}

export interface ApiError {
  code: string;
  message: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  error: ApiError | null;
}

/**
 * UI kiegészítő típus a kategóriák megjelenítéséhez (pl. kategória kép és darabszám).
 */
export interface CategorySummary {
  categoryId: number;
  categoryName: string;
  image: string;
  itemCount: number;
}
