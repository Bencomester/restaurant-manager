import React from 'react';
import type { CartItem } from '../../types/cart';
import './CartPage.css';

export interface CartPageProps {
  items: CartItem[];
  onUpdateQuantity: (itemId: number, newQuantity: number) => void;
  onRemoveItem: (itemId: number) => void;
  onClearCart: () => void;
  onNavigateHome: () => void;
  onProceedToCheckout?: () => void;
}

const FALLBACK_FOOD_IMG =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80';

export const CartPage: React.FC<CartPageProps> = ({
  items,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onNavigateHome,
  onProceedToCheckout,
}) => {
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.item.price * item.quantity, 0);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('hu-HU').format(price) + ' Ft';
  };

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const target = e.currentTarget;
    if (target.src !== FALLBACK_FOOD_IMG) {
      target.src = FALLBACK_FOOD_IMG;
    }
  };

  /**
   * Visszatérés közvetlenül az étlap kategóriáihoz
   */
  const handleBackToMenu = () => {
    onNavigateHome();
    setTimeout(() => {
      document.getElementById('etlap-kategoriak')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  return (
    <div className="cart-page">
      {/* 1. Hero Címsor Szekció */}
      <section className="cart-page-hero">
        <div className="cart-page-hero-container">
          <nav className="cart-page-breadcrumbs">
            <a href="#home" onClick={(e) => { e.preventDefault(); onNavigateHome(); }}>
              Főoldal
            </a>
            <span> / </span>
            <span>Kosár</span>
          </nav>
          <h1 className="cart-page-title">AZ ÖN KOSARA</h1>
          <p className="cart-page-subtitle">
            Tekintse át a kiválasztott fine dining fogásokat, módosítsa a mennyiségeket, és adja le rendelését kényelmesen.
          </p>
        </div>
      </section>

      {/* 2. Fő tartalom: Üres állapot VAGY Kétoszlopos tétellista + Összegzés */}
      <main className="cart-page-main">
        {items.length === 0 ? (
          /* Üres kosár nézet bátorító üzenettel és étlapra vezető gombbal */
          <div className="cart-page-empty">
            <span className="cart-page-empty-icon">🍽️</span>
            <h2 className="cart-page-empty-title">A kosara jelenleg üres</h2>
            <p className="cart-page-empty-desc">
              Úgy tűnik, még nem választott ételeink közül. Látogasson el étlapunkra, és válogasson a séfünk által készített ínyencségekből!
            </p>
            <button
              type="button"
              className="btn-primary-gold"
              onClick={handleBackToMenu}
            >
              <span>Étlap böngészése</span>
              <span>→</span>
            </button>
          </div>
        ) : (
          /* Kétoszlopos reszponzív elrendezés */
          <div className="cart-layout-grid">
            {/* Bal oszlop: Kiválasztott ételek listája */}
            <div className="cart-items-column">
              <div className="cart-items-header">
                <h2 className="cart-items-headline">
                  Kiválasztott ételek ({totalCount} tétel)
                </h2>
                <button
                  type="button"
                  className="cart-clear-link"
                  onClick={onClearCart}
                >
                  Kosár ürítése
                </button>
              </div>

              {/* Tételkártyák listája */}
              <div className="cart-page-items">
                {items.map(({ item, quantity }) => (
                  <article key={item.id} className="cart-page-item">
                    <img
                      src={item.img || FALLBACK_FOOD_IMG}
                      alt={item.name}
                      className="cart-page-item-image"
                      loading="lazy"
                      onError={handleImageError}
                    />

                    <div className="cart-page-item-details">
                      <div className="cart-page-item-header">
                        <div>
                          <h3 className="cart-page-item-name">{item.name}</h3>
                          {item.description && (
                            <p className="cart-page-item-desc">{item.description}</p>
                          )}
                          {/* Allergének megjelölése */}
                          {item.allergens && item.allergens.length > 0 && (
                            <div className="cart-page-item-allergens">
                              {item.allergens.map((allergen) => (
                                <span key={allergen.id} className="cart-page-allergen-tag">
                                  {allergen.name}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Tétel törlése gomb */}
                        <button
                          type="button"
                          className="cart-page-item-remove"
                          onClick={() => onRemoveItem(item.id)}
                          title="Tétel eltávolítása"
                        >
                          🗑️
                        </button>
                      </div>

                      {/* Lábléc: egységár, darabszám léptető (- / +) és tételes végösszeg */}
                      <div className="cart-page-item-footer">
                        <span className="cart-page-unit-price">
                          Egységár: <strong>{formatPrice(item.price)}</strong>
                        </span>

                        <div className="cart-page-qty-ctrl">
                          <button
                            type="button"
                            className="cart-page-qty-btn"
                            onClick={() => onUpdateQuantity(item.id, quantity - 1)}
                          >
                            −
                          </button>
                          <span className="cart-page-qty-num">{quantity}</span>
                          <button
                            type="button"
                            className="cart-page-qty-btn"
                            onClick={() => onUpdateQuantity(item.id, quantity + 1)}
                          >
                            +
                          </button>
                        </div>

                        <span className="cart-page-total-price">
                          {formatPrice(item.price * quantity)}
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {/* Vissza az étlaphoz másodlagos gomb */}
              <button
                type="button"
                className="cart-back-btn"
                onClick={handleBackToMenu}
              >
                <span>← Vissza az étlaphoz</span>
              </button>
            </div>

            {/* Jobb oszlop: Rendelés összegzése (Sticky lebegő kártya) */}
            <aside className="cart-summary-column">
              <h2 className="cart-summary-headline">Rendelés Összegzése</h2>

              {/* Részletező sorok */}
              <div className="cart-calc-row">
                <span>Részösszeg ({totalCount} tétel):</span>
                <strong>{formatPrice(subtotal)}</strong>
              </div>

              <div className="cart-total-divider" />

              {/* Fizetendő végösszeg kiemelt arany színnel */}
              <div className="cart-calc-total-row">
                <span className="cart-calc-total-label">Fizetendő összeg:</span>
                <span className="cart-calc-total-amount">{formatPrice(subtotal)}</span>
              </div>

              {/* Rendelés leadása gomb */}
              <button
                type="button"
                className="btn-checkout-cta"
                onClick={onProceedToCheckout || (() => alert('Rendelés folyamat: Hamarosan!'))}
              >
                <span>Tovább a rendeléshez</span>
                <span>→</span>
              </button>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
};

export default CartPage;
