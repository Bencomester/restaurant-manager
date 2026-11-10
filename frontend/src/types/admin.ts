import type {MenuItemDto, MenuCategoryDto} from "./menu.ts";

/*
* ADMIN / CRUD PAYLOADOK (Request DTO-k)
* */

// Új allergén létrehozása, szerkesztése
export interface CreateAllergenDto {
    name: string;
}

export type UpdateAllergenDto = Partial<CreateAllergenDto>;

// Új kategória létrehozása, szerkesztése
export interface CreateCategoryDto{
    categoryName: string;
}

export type UpdateCategoryDto = Partial<CreateCategoryDto>;

// Új étel/ital elem hozzáadása
export interface CreateMenuItemDto {
    name: string;
    price: number;
    description: string;
    img?: string;
    active: boolean;
    categoryId: number;
    allergenIds: number[];
}

/*
* Étel/ital módosítás
* Partial - bármelyik mező külön is frissíthető
* */
export type UpdateMenuItemDto = Partial<CreateMenuItemDto>;

/*
* ADMIN UI ÁLLAPOT ÉS MODAL TÍPUSOK
* */

// Milyen műveleti ablak van nyitvaaz admin felületen
export type AdminModalType =
    | 'ADD_CATEGORY'
    | 'EDIT_CATEGORY'
    | 'ADD_ITEM'
    | 'EDIT_ITEM'
    | 'MANAGE_ALLERGENS'
    | null;

export interface AdminModalState {
    type: AdminModalType;
    selectedItem?: MenuItemDto;
    selectedCategory?: MenuCategoryDto;
}