import React from 'react';
import './Navbar.css';

interface NavbarProps {
  cartCount?: number;
  onOpenCart?: () => void;
  onNavigateHome?: () => void;
  /** Asztalfoglalásra váltás eseménykezelője */
  onNavigateReservation?: () => void;
  /** Bejelentkezésre / Profilra váltás eseménykezelője */
  onNavigateLogin?: () => void;
  /** Jelenleg aktív oldal a navigációs link kiemeléséhez */
  activePage?: 'home' | 'cart' | 'reservation' | 'login' | 'register';
}

export const Navbar: React.FC<NavbarProps> = ({
  cartCount = 0,
  onOpenCart,
  onNavigateHome,
  onNavigateReservation,
  onNavigateLogin,
  activePage = 'home',
}) => {
  const handleMenuClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (activePage !== 'home' && onNavigateHome) {
      onNavigateHome();
      setTimeout(() => {
        document.getElementById('etlap-kategoriak')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      document.getElementById('etlap-kategoriak')?.scrollIntoView({ behavior: 'smooth' });
    }
  };
  const handleReservationClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (onNavigateReservation) {
      onNavigateReservation();
    } else {
      window.location.hash = '#reservation';
    }
  };

  return (
    <header className="flavoria-header">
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
            <a href="#facebook">f</a>
            <a href="#instagram">📸</a>
          </div>
        </div>
      </div>

      <nav className="main-nav">
        <div className="nav-container">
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
              href="#etlap-kategoriak"
              className="nav-link"
              onClick={handleMenuClick}
            >
              ÉTLAP
            </a>
          </div>
          <div
            className="brand-logo"
            style={{ cursor: 'pointer' }}
            onClick={onNavigateHome}
          >
            <span className="crown-icon">👑</span>
            <h1 className="brand-name">FLAVORIA</h1>
            <span className="brand-tagline">FINE DINING ÉTTEREM</span>
          </div>

          <div className="nav-links right-links">
            <a
              href="#reservation"
              className={`nav-link ${activePage === 'reservation' ? 'active' : ''}`}
              onClick={handleReservationClick}
            >
              ASZTALFOGLALÁS
            </a>
            <div className="nav-actions">
              <button
                type="button"
                className={`icon-btn profile-nav-btn ${activePage === 'login' ? 'active' : ''}`}
                onClick={onNavigateLogin}
                title="Bejelentkezés / Fiók"
                aria-label="Profil vagy bejelentkezés"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </button>

              <button
                type="button"
                className={`icon-btn cart-nav-btn ${activePage === 'cart' ? 'active' : ''}`}
                onClick={onOpenCart}
                title="Kosár megtekintése"
                aria-label="Kosár megtekintése"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="9" cy="21" r="1" />
                  <circle cx="20" cy="21" r="1" />
                  <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                </svg>
                {cartCount > 0 && <span className="cart-nav-badge">{cartCount}</span>}
              </button>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
};
