import type { MenuItemDto } from './menu';

/**
 * Kosárban lévő tétel típusa.
 */
export interface CartItem {
  item: MenuItemDto;
  quantity: number;
}

/**
 * Rendelés összesítő típusa.
 */
export interface OrderSummary {
  subtotal: number;
  deliveryFee: number;
  total: number;
  isDeliveryFree: boolean;
  remainingForFreeDelivery: number;
}

