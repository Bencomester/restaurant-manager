import React, { useState } from 'react';
import { Hero } from '../../components/customer/Hero';
import { CategorySelector } from '../../components/customer/CategorySelector';
import { DishesSection } from '../../components/customer/DishesSection';
import type { MenuItemDto } from '../../types/menu';
import './HomePage.css';

interface HomePageProps {
  onAddToCart: (item: MenuItemDto) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onAddToCart }) => {
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(1);

  return (
    <div className="home-page">
      <main>
        {/* 1. Hero Szekció (Kiemelt ajánlat és ételfotó) */}
        <Hero />

        {/* 2. Kategória Választó (Backendből érkező kategóriák) */}
        <CategorySelector
          selectedCategoryId={selectedCategoryId}
          onSelectCategory={(id) => setSelectedCategoryId(id)}
        />

        {/* 3. Kiválasztott kategóriához tartozó ételek listája */}
        <DishesSection
          categoryId={selectedCategoryId}
          onAddToCart={onAddToCart}
        />
      </main>
    </div>
  );
};

export default HomePage;
