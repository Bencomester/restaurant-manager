import React, { useState } from 'react';
import { Navbar } from '../../components/customer/Navbar';
import { Hero } from '../../components/customer/Hero';
import { CategorySelector } from '../../components/customer/CategorySelector';
import { DishesSection } from '../../components/customer/DishesSection';
import type { MenuItemDto } from '../../types/menu';
import './HomePage.css';

export const HomePage: React.FC = () => {
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(1);

  const handleAddToCart = (item: MenuItemDto) => {
    console.log('[Cart] Étel hozzáadva a kosárhoz:', item.name, item.price);
  };

  return (
    <div className="home-page">
      {/* 1. Fejléc és Navigáció */}
      <Navbar />

      <main>
        {/* 2. Hero Szekció (Kiemelt ajánlat és ételfotó) */}
        <Hero />

        {/* 3. Kategória Választó (API-ból/Service-ből érkező kategóriák) */}
        <CategorySelector
          selectedCategoryId={selectedCategoryId}
          onSelectCategory={(id) => setSelectedCategoryId(id)}
        />

        {/* 4. Kiválasztott kategóriához tartozó ételek listája */}
        <DishesSection
          categoryId={selectedCategoryId}
          onAddToCart={handleAddToCart}
        />
      </main>
    </div>
  );
};

export default HomePage;
