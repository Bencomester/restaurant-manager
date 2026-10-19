import React, { useEffect, useState } from 'react';
import { menuService } from '../../services/menuService';
import type { CategorySummary } from '../../types/menu';

interface CategorySelectorProps {
  selectedCategoryId?: number | null;
  onSelectCategory?: (categoryId: number) => void;
}

export const CategorySelector: React.FC<CategorySelectorProps> = ({
  selectedCategoryId,
  onSelectCategory,
}) => {
  const [categories, setCategories] = useState<CategorySummary[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [internalSelectedId, setInternalSelectedId] = useState<number | null>(null);

  useEffect(() => {
    let isMounted = true;

    menuService
      .getCategories()
      .then((data) => {
        if (!isMounted) return;
        setCategories(data);
        if (data.length > 0) {
          const initialId = data[0].categoryId;
          setInternalSelectedId(initialId);
          if (onSelectCategory && selectedCategoryId === undefined) {
            onSelectCategory(initialId);
          }
        }
      })
      .catch((err) => {
        console.error('Hiba a kategóriák betöltésekor:', err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [onSelectCategory, selectedCategoryId]);

  const activeId = selectedCategoryId !== undefined ? selectedCategoryId : internalSelectedId;

  const handleSelect = (categoryId: number) => {
    setInternalSelectedId(categoryId);
    if (onSelectCategory) {
      onSelectCategory(categoryId);
    }
  };

  return (
    <section className="categories-section" id="etlap-kategoriak">
      <div className="section-header">
        <h3 className="section-title">ÉTLAPUNK KATEGÓRIÁI</h3>
        <div className="section-divider">
          <span className="line"></span>
          <span className="symbol">👑</span>
          <span className="line"></span>
        </div>
      </div>

      {loading ? (
        <div className="categories-loading">
          <span className="loading-spinner"></span>
          <p>Kategóriák betöltése...</p>
        </div>
      ) : (
        <div className="categories-grid">
          {categories.map((category) => {
            const isSelected = category.categoryId === activeId;
            return (
              <button
                key={category.categoryId}
                type="button"
                className={`category-item ${isSelected ? 'selected' : ''}`}
                onClick={() => handleSelect(category.categoryId)}
                title={`${category.categoryName} (${category.itemCount} étel)`}
              >
                <div className="category-image-wrapper">
                  <img
                    src={category.image}
                    alt={category.categoryName}
                    className="category-image"
                    loading="lazy"
                  />
                </div>
                <span className="category-name">{category.categoryName}</span>
                {category.itemCount > 0 && (
                  <span className="category-count">{category.itemCount} fogás</span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
};
