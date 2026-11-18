import React, { useState } from 'react';
import type { CartItem } from '../../types/cart';
import type { OrderCreateDto, OrderDto } from '../../types/order';
import { orderService } from '../../services/orderService';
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

/** Az étterem 10 asztala az ülőhelyek kapacitásával */
const RESTAURANT_TABLES = [
  { id: 1, name: '1. asztal (2 fős)' },
  { id: 2, name: '2. asztal (2 fős)' },
  { id: 3, name: '3. asztal (4 fős)' },
  { id: 4, name: '4. asztal (4 fős)' },
  { id: 5, name: '5. asztal (4 fős)' },
  { id: 6, name: '6. asztal (4 fős)' },
  { id: 7, name: '7. asztal (6 fős)' },
  { id: 8, name: '8. asztal (6 fős)' },
  { id: 9, name: '9. asztal (8 fős)' },
  { id: 10, name: '10. asztal (8 fős)' },
];

export const CartPage: React.FC<CartPageProps> = ({
  items,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onNavigateHome,
}) => {
  // Asztal és megjegyzés állapotok
  const [selectedTableId, setSelectedTableId] = useState<number | ''>(1);
  const [orderNote, setOrderNote] = useState<string>('');

  // Rendelés leadás folyamat állapotok
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [completedOrder, setCompletedOrder] = useState<OrderDto | null>(null);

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

  const handleCheckoutSubmit = async () => {
    if (items.length === 0) return;

    if (!selectedTableId) {
      setErrorMessage('Kérjük, válasszon egy asztalt a rendelés leadásához!');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    // A backend OrderCreateDto struktúrájához pontosan illeszkedő JSON payload
    const orderPayload: OrderCreateDto = {
      userId: 1, // Alapértelmezett vendég azonosító (a bejelentkezési modul integrációjáig)
      tableId: Number(selectedTableId),
      note: orderNote.trim() ? orderNote.trim() : undefined,
      items: items.map((ci) => ({
        menuId: ci.item.id,
        amount: ci.quantity,
      })),
    };

    try {
      const created = await orderService.createOrder(orderPayload);
      setCompletedOrder(created);
      onClearCart();
    } catch (err: unknown) {
      console.error('Rendelés hiba:', err);
      const msg = err instanceof Error ? err.message : 'Ismeretlen hiba történt a rendelés leadása során.';
      setErrorMessage(msg || 'Nem sikerült elküldeni a rendelést. Kérjük próbálja újra!');
    } finally {
      setIsSubmitting(false);
    }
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
            Tekintse át a kiválasztott fine dining fogásokat, adja meg az asztal számát, és rendeljen kényelmesen.
          </p>
        </div>
      </section>

      {/* 2. Fő tartalom: Üres állapot VAGY Kétoszlopos tétellista + Összegzés */}
      <main className="cart-page-main">
        {items.length === 0 ? (
          /* Üres kosár nézet bátorító üzenettel és étlapra vezető gombbal */
        {completedOrder ? (
          /* Sikeres rendelés megerősítő nézet */
          <div className="cart-order-success-card">
            <div className="cart-order-success-badge">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <h2 className="cart-order-success-title">Köszönjük a rendelését!</h2>
            <p className="cart-order-success-subtitle">
              Rendelését sikeresen rögzítettük és továbbítottuk konyhánk felé.
            </p>

            <div className="cart-order-meta-grid">
              <div className="cart-order-meta-item">
                <span className="cart-order-meta-label">Rendelés azonosító:</span>
                <span className="cart-order-meta-value">#{completedOrder.id}</span>
              </div>
              <div className="cart-order-meta-item">
                <span className="cart-order-meta-label">Kiválasztott asztal:</span>
                <span className="cart-order-meta-value">{completedOrder.tableId ?? selectedTableId}. asztal</span>
              </div>
              <div className="cart-order-meta-item">
                <span className="cart-order-meta-label">Végösszeg:</span>
                <span className="cart-order-meta-value">{formatPrice(completedOrder.totalPrice || subtotal)}</span>
              </div>
              <div className="cart-order-meta-item">
                <span className="cart-order-meta-label">Státusz:</span>
                <span className="cart-order-meta-value cart-order-status-badge">
                  {completedOrder.status || 'Folyamatban'}
                </span>
              </div>
            </div>

            {completedOrder.note && (
              <div className="cart-order-note-display">
                <strong>Megjegyzés a konyhának:</strong> {completedOrder.note}
              </div>
            )}

            <p className="cart-order-help-text">
              Felszolgálóink hamarosan az Ön asztalához érkeznek a frissen elkészített ételekkel. Jó étvágyat kívánunk!
            </p>

            <button
              type="button"
              className="btn-primary-gold"
              onClick={onNavigateHome}
            >
              <span>Vissza az étlaphoz</span>
              <span>→</span>
            </button>
          </div>
        ) : items.length === 0 ? (
          /* Üres kosár nézet */
          <div className="cart-page-empty">
            <div className="cart-page-empty-icon" aria-hidden="true">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
            </div>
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
          /* Kétoszlopos elrendezés: Kosár tételek és Rendelés összegzése */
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
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                            <line x1="10" y1="11" x2="10" y2="17" />
                            <line x1="14" y1="11" x2="14" y2="17" />
                          </svg>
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

            {/* Jobb oszlop: Rendelés összegzés, asztalválasztás és leadás */}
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

              {/* Asztal kiválasztása legördülő menüből (1-10 asztal) */}
              <div className="cart-form-group">
                <label htmlFor="table-select" className="cart-form-label">
                  Asztal kiválasztása <span className="cart-required-star">*</span>
                </label>
                <select
                  id="table-select"
                  className="cart-select-field"
                  value={selectedTableId}
                  onChange={(e) => setSelectedTableId(e.target.value ? Number(e.target.value) : '')}
                >
                  <option value="">-- Válasszon asztalt --</option>
                  {RESTAURANT_TABLES.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
                <span className="cart-form-hint">
                  Kérjük, adja meg annak az asztalnak a számát, amelynél helyet foglalt.
                </span>
              </div>

              {/* Megjegyzés a konyhának / felszolgálónak */}
              <div className="cart-form-group">
                <label htmlFor="order-note" className="cart-form-label">
                  Megjegyzés a konyhának (opcionális)
                </label>
                <textarea
                  id="order-note"
                  className="cart-textarea-field"
                  rows={3}
                  placeholder="Pl.: Kérjük csípős szósz nélkül, vagy ételallergia jelzése..."
                  value={orderNote}
                  onChange={(e) => setOrderNote(e.target.value)}
                  maxLength={300}
                />
              </div>

              {/* Hibaüzenet (ha van) */}
              {errorMessage && (
                <div className="cart-error-banner" role="alert">
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Rendelés leadása gomb */}
              <button
                type="button"
                className="btn-checkout-cta"
                onClick={handleCheckoutSubmit}
                disabled={isSubmitting || items.length === 0}
              >
                {isSubmitting ? (
                  <span>Rendelés rögzítése folyamatban...</span>
                ) : (
                  <>
                    <span>Rendelés leadása</span>
                    <span>→</span>
                  </>
                )}
              </button>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
};

export default CartPage;
