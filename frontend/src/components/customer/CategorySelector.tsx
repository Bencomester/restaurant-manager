import React, { useState } from 'react';

export interface CategoryItem {
  id: string;
  name: string;
  image: string;
}

const CATEGORIES: CategoryItem[] = [
  {
    id: 'starters',
    name: 'Előételek',
    image: 'https://images.unsplash.com/photo-1541544741938-0af808871cc0?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'main-course',
    name: 'Főételek',
    image: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'desserts',
    name: 'Desszertek',
    image: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'beverages',
    name: 'Italok',
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'pizza',
    name: 'Pizzák',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'chef-specials',
    name: 'Séf Ajánlata',
    image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=400&q=80',
  },
];

export const CategorySelector: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('starters');

  return (
    <section className="categories-section">
      <div className="section-header">
        <h3 className="section-title">ÉTLAPUNK KATEGÓRIÁI</h3>
        <div className="section-divider">
          <span className="line"></span>
          <span className="symbol">👑</span>
          <span className="line"></span>
        </div>
      </div>

      <div className="categories-grid">
        {CATEGORIES.map((category) => {
          const isSelected = category.id === selectedId;
          return (
            <button
              key={category.id}
              type="button"
              className={`category-item ${isSelected ? 'selected' : ''}`}
              onClick={() => setSelectedId(category.id)}
            >
              <div className="category-image-wrapper">
                <img
                  src={category.image}
                  alt={category.name}
                  className="category-image"
                />
              </div>
              <span className="category-name">{category.name}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
