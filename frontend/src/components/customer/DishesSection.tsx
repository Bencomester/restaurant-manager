import React, { useEffect, useState } from 'react';
import { menuService } from '../../services/menuService';
import type { MenuItemDto } from '../../types/menu';

interface DishesSectionProps {
  categoryId: number | null;
  onAddToCart?: (item: MenuItemDto) => void;
}

const FALLBACK_FOOD_IMG =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80';

export const DishesSection: React.FC<DishesSectionProps> = ({
  categoryId,
  onAddToCart,
}) => {
  const [items, setItems] = useState<MenuItemDto[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    if (categoryId === null) return;

    let isMounted = true;
    setIsLoading(true);
    setItems([]);

    menuService
      .getMenuItemsByCategory(categoryId)
      .then((data) => {
        if (!isMounted) return;
        // Csak az aktív ételeket jelenítjük meg a vendégek számára
        const activeDishes = (data || []).filter((item) => item.active !== false);
        setItems(activeDishes);
      })
      .catch((err) => {
        console.error('[DishesSection] Hiba az ételek betöltésekor:', err);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [categoryId]);

  if (categoryId === null) {
    return null;
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('hu-HU').format(price) + ' Ft';
  };

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const target = e.currentTarget;
    if (target.src !== FALLBACK_FOOD_IMG) {
      target.src = FALLBACK_FOOD_IMG;
    }
  };

  return (
    <section className="dishes-section">
      <div className="dishes-container">
        {isLoading && items.length === 0 ? (
          <div className="dishes-loading">
            <span className="loading-spinner"></span>
            <p>Ételek betöltése...</p>
          </div>
        ) : items.length === 0 ? (
          <div className="dishes-empty">
            <p>Ebben a kategóriában jelenleg nincsenek elérhető ételek.</p>
          </div>
        ) : (
          <div className="dishes-grid" key={categoryId}>
            {items.map((item, index) => (
              <article
                key={item.id}
                className="dish-card"
                style={{ '--card-index': index } as React.CSSProperties}
              >
                {/* Étel fotója árcédula jelvénnyel */}
                <div className="dish-image-wrapper">
                  <img
                    src={item.img || FALLBACK_FOOD_IMG}
                    alt={item.name}
                    className="dish-image"
                    loading="lazy"
                    onError={handleImageError}
                  />
                  <div className="dish-price-badge">{formatPrice(item.price)}</div>
                </div>

                <div className="dish-content">
                  <div className="dish-header">
                    <h4 className="dish-name">{item.name}</h4>
                  </div>

                  {item.description && (
                    <p className="dish-description">{item.description}</p>
                  )}

                  {item.allergens && item.allergens.length > 0 && (
                    <div className="dish-allergens">
                      <span className="allergens-label">Allergének:</span>
                      <div className="allergens-list">
                        {item.allergens.map((allergen) => (
                          <span key={allergen.id} className="allergen-tag">
                            {allergen.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="dish-actions">
                    <button
                      type="button"
                      className="btn-add-to-cart"
                      onClick={() => onAddToCart && onAddToCart(item)}
                    >
                      <span>+ Kosárba</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
