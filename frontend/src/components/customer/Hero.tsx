import React from 'react';

interface HeroProps {
  onNavigateReservation?: () => void;
  onExploreMenu?: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  onNavigateReservation,
  onExploreMenu,
}) => {
  const handleExploreMenu = () => {
    if (onExploreMenu) {
      onExploreMenu();
      return;
    }
    const menuSection = document.getElementById('etlap-kategoriak');
    if (menuSection) {
      menuSection.scrollIntoView({ behavior: 'smooth' });
    }
  };
  const handleReservationClick = () => {
    if (onNavigateReservation) {
      onNavigateReservation();
    } else {
      window.location.hash = '#reservation';
    }
  };

  return (
    <section className="flavoria-hero">
      <div className="hero-container">
        <div className="hero-content">
          <span className="hero-subtitle">EXKLUZÍV GASZTROÉLMÉNY</span>
          <h2 className="hero-title">
            Különleges Ízek,<br />
            Felejthetetlen <span className="highlight-text">Pillanatok</span>
          </h2>
          <p className="hero-description">
            Az ízek, a művészet és az elegancia tökéletes harmóniája.<br />
            Minden érzéked kényeztetésére teremtve.
          </p>

          <div className="hero-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleReservationClick}
            >
              ASZTALFOGLALÁS
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={handleExploreMenu}
            >
              ÉTLAP MEGTEKINTÉSE
            </button>
          </div>

          {/* Lapozó vizuális jelzések */}
          <div className="hero-indicators">
            <span className="dot active"></span>
            <span className="dot"></span>
            <span className="dot"></span>
          </div>
        </div>

        {/* Jobb oldali étel fotó */}
        <div className="hero-media">
          <div className="dish-showcase">
            <img
              src="https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80"
              alt="Gourmet Fine Dining Dish"
              className="dish-image"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>
  );
};
