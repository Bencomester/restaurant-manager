import React, { useEffect, useState } from 'react';
import type { MenuItemDto } from '../../types/menu';
import './CartNotification.css';

export interface CartNotificationProps {
  /** A legutóbb kosárba helyezett étel tétel, ha null, a felugró ablak nem látható */
  item: MenuItemDto | null;
  /** Felugró ablak bezárása */
  onClose: () => void;
  /** Tovább a kosár oldalra */
  onGoToCart: () => void;
  /** Automatikus eltűnési idő milliszekundumban (alapértelmezett: 4500ms) */
  autoDismissMs?: number;
}

const FALLBACK_FOOD_IMG =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=300&q=80';

export const CartNotification: React.FC<CartNotificationProps> = ({
  item,
  onClose,
  onGoToCart,
  autoDismissMs = 4500,
}) => {
  const [isPaused, setIsPaused] = useState<boolean>(false);

  // Automatikus bezárás időzítő (egér ráhúzásakor megáll, elhúzáskor újraindul)
  useEffect(() => {
    if (!item || isPaused) return;

    const timer = setTimeout(() => {
      onClose();
    }, autoDismissMs);

    return () => {
      clearTimeout(timer);
    };
  }, [item, isPaused, autoDismissMs, onClose]);

  if (!item) return null;

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('hu-HU').format(price) + ' Ft';
  };

  return (
    <div
      className="cart-toast-wrapper"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      role="status"
    >
      <div className="cart-toast-card">
        {/* Fejléc: Státusz és Bezárás gomb */}
        <div className="cart-toast-header">
          <div className="cart-toast-status">
            <span className="toast-badge-check">✓</span>
            <span className="toast-status-title">Hozzáadva a kosárhoz!</span>
          </div>
          <button
            type="button"
            className="toast-close-btn"
            onClick={onClose}
            title="Bezárás"
          >
            ✕
          </button>
        </div>

        {/* Tartalom: Étel fotó és adatok */}
        <div className="cart-toast-body">
          <img
            src={item.img || FALLBACK_FOOD_IMG}
            alt={item.name}
            className="cart-toast-img"
            onError={(e) => {
              e.currentTarget.src = FALLBACK_FOOD_IMG;
            }}
          />
          <div className="cart-toast-info">
            <h4 className="cart-toast-item-name">{item.name}</h4>
            <span className="cart-toast-item-price">{formatPrice(item.price)}</span>
          </div>
        </div>

        {/* Alsó gombsor: Vásárlás folytatása és Ugrás a kosárhoz */}
        <div className="cart-toast-actions">
          <button
            type="button"
            className="toast-btn-secondary"
            onClick={onClose}
          >
            Vásárlás folytatása
          </button>
          <button
            type="button"
            className="toast-btn-primary"
            onClick={onGoToCart}
          >
            Kosár megtekintése →
          </button>
        </div>
      </div>
    </div>
  );
};

export default CartNotification;
