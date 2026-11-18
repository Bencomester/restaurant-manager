import React from 'react';

interface NavbarProps {
  cartCount?: number;
  onOpenCart?: () => void;
  onNavigateHome?: () => void;
  onOpenLogin?: () => void;
  activePage?: 'home' | 'cart';
}

export const Navbar: React.FC<NavbarProps> = ({
  cartCount = 0,
  onOpenCart,
  onNavigateHome,
  onOpenLogin,
  activePage = 'home',
}) => {
  return (
    <header className="flavoria-header">
      {/* Felső információs sáv */}
      <div className="top-bar">
        <div className="top-bar-container">
          <div className="top-contact">
            <span>📞 +36 1 234 5678</span>
            <span>✉️ info@flavoria.hu</span>
          </div>
          <div className="top-info">
            <span>Ingyenes kiszállítás 15 000 Ft feletti rendelés esetén</span>
          </div>
          <div className="top-socials">
            <span>Kövess minket:</span>
            <a href="#facebook" aria-label="Facebook">f</a>
            <a href="#instagram" aria-label="Instagram">📸</a>
          </div>
        </div>
      </div>

      {/* Fő navigáció */}
      <nav className="main-nav">
        <div className="nav-container">
          {/* Bal oldali menüpontok */}
          <div className="nav-links left-links">
            <a
              href="#home"
              className={`nav-link ${activePage === 'home' ? 'active' : ''}`}
              onClick={(e) => {
                if (onNavigateHome) {
                  e.preventDefault();
                  onNavigateHome();
                }
              }}
            >
              FŐOLDAL
            </a>
            <a
              href="#menu"
              className="nav-link"
              onClick={(e) => {
                if (onNavigateHome) {
                  e.preventDefault();
                  onNavigateHome();
                }
              }}
            >
              ÉTLAP
            </a>
            <a href="#about" className="nav-link">RÓLUNK</a>
          </div>

          {/* Középső Logó */}
          <div
            className="brand-logo"
            style={{ cursor: 'pointer' }}
            onClick={onNavigateHome}
          >
            <span className="crown-icon">👑</span>
            <h1 className="brand-name">FLAVORIA</h1>
            <span className="brand-tagline">FINE DINING ÉTTEREM</span>
          </div>

          {/* Jobb oldali menüpontok és ikonok */}
          <div className="nav-links right-links">
            <a href="#reservation" className="nav-link">ASZTALFOGLALÁS</a>
            <div className="nav-dropdown">
              <a href="#pages" className="nav-link">OLDALAK ▾</a>
            </div>
            <div className="nav-actions">
              <button type="button" className="icon-btn" aria-label="Keresés">🔍</button>
              <button
                type="button"
                className="icon-btn"
                aria-label="Profil"
                title="Bejelentkezés"
                onClick={onOpenLogin || (() => { window.location.hash = '#login'; })}
              >
                👤
              </button>
              <button
                type="button"
                className={`icon-btn cart-nav-btn ${activePage === 'cart' ? 'active' : ''}`}
                onClick={onOpenCart}
                aria-label="Kosár megnyitása"
                title="Kosár megtekintése"
              >
                🛒
                {cartCount > 0 && <span className="cart-nav-badge">{cartCount}</span>}
              </button>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
};
