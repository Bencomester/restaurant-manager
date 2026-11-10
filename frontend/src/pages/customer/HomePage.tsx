import React, { useState } from 'react';
import { Hero } from '../../components/customer/Hero';
import { CategorySelector } from '../../components/customer/CategorySelector';
import { DishesSection } from '../../components/customer/DishesSection';
import type { MenuItemDto } from '../../types/menu';
import './HomePage.css';

interface HomePageProps {
  /** Kosárba helyezés kezelője az étel tétel átadásával */
  onAddToCart: (item: MenuItemDto) => void;
  /** Asztalfoglalásra navigálás kezelője */
  onNavigateReservation?: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onAddToCart,
  onNavigateReservation,
}) => {
  /**
   * TISZTÍTÁS:
   * A kezdő kategória azonosítót korábban `1`-re inicializáltuk.
   * Most `null`-ra állítjuk, így a `CategorySelector` automatikusan és dinamikusan
   * a Spring Boot backendről érkező legelső létező kategóriát választja ki.
   */
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);

  return (
    <div className="home-page">
      <main>
        {/* 1. Hero Szekció (Kiemelt ajánlat, ételfotó és gyorsgombok) */}
        <Hero onNavigateReservation={onNavigateReservation} />

        {/* 2. Kategória Választó (Backendből érkező dinamikus kategóriák) */}
        <CategorySelector
          selectedCategoryId={selectedCategoryId}
          onSelectCategory={(id) => setSelectedCategoryId(id)}
        />

        {/* 3. Kiválasztott kategóriához tartozó aktív ételek listája */}
        <DishesSection
          categoryId={selectedCategoryId}
          onAddToCart={onAddToCart}
        />
      </main>
    </div>
  );
};

export default HomePage;
