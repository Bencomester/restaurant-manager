import React, { useState, useEffect } from 'react';
import type { MenuItemDto, CategorySummary, AllergenDto } from '../../types/menu';
import './ItemFormModal.css';

interface ItemFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (itemData: Partial<MenuItemDto>) => void;
    initialData?: MenuItemDto | null;
    categories: CategorySummary[];
    allergens: AllergenDto[];
}

export const ItemFormModal: React.FC<ItemFormModalProps> = ({
                                                                isOpen,
                                                                onClose,
                                                                onSave,
                                                                initialData,
                                                                categories = [],
                                                                allergens = [],
                                                            }) => {
    const [name, setName] = useState('');
    const [price, setPrice] = useState<string>('');
    const [description, setDescription] = useState('');
    const [img, setImg] = useState('');
    const [categoryId, setCategoryId] = useState<number | ''>('');
    const [selectedAllergenIds, setSelectedAllergenIds] = useState<number[]>([]);

    useEffect(() => {
        if (!isOpen) return;

        if (initialData) {
            setName(initialData.name || '');
            setPrice(
                initialData.price !== undefined && initialData.price !== null
                    ? String(initialData.price)
                    : ''
            );
            setDescription(initialData.description || '');
            setImg(initialData.img || '');

            const catObj = initialData.category as { categoryId?: number; id?: number } | undefined;
            setCategoryId(catObj?.categoryId ?? catObj?.id ?? '');
            setSelectedAllergenIds(
                Array.isArray(initialData.allergens) ? initialData.allergens.map((a) => a.id) : []
            );
        } else {
            setName('');
            setPrice('');
            setDescription('');
            setImg('');
            const firstCat = categories[0] as { categoryId?: number; id?: number } | undefined;
            setCategoryId(firstCat?.categoryId ?? firstCat?.id ?? '');
            setSelectedAllergenIds([]);
        }
    }, [initialData, categories, isOpen]);

    if (!isOpen) return null;

    const handleAllergenToggle = (allergenId: number) => {
        setSelectedAllergenIds((prev) =>
            prev.includes(allergenId)
                ? prev.filter((id) => id !== allergenId)
                : [...prev, allergenId]
        );
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const selectedCategory = categories.find(
            (c) => (c.categoryId || c.categoryId) === Number(categoryId)
        );
        const selectedAllergens = (allergens || []).filter((a) => selectedAllergenIds.includes(a.id));

        onSave({
            id: initialData?.id,
            name,
            price: price === '' ? 0 : Number(price),
            description,
            img,
            active: initialData ? initialData.active : true,
            category: selectedCategory,
            allergens: selectedAllergens,
        });
        onClose();
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <h2>{initialData ? 'Étel szerkesztése' : 'Új étel hozzáadása'}</h2>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Név *</label>
                        <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </div>

                    <div className="form-group">
                        <label>Ár (Ft) *</label>
                        <input
                            type="number"
                            required
                            min="0"
                            placeholder="Pl. 2490"
                            value={price}
                            onChange={(e) => setPrice(e.target.value)}
                        />
                    </div>

                    <div className="form-group">
                        <label>Kategória *</label>
                        <select
                            value={categoryId}
                            onChange={(e) => setCategoryId(Number(e.target.value))}
                            required
                        >
                            <option value="" disabled>Válassz kategóriát...</option>
                            {(categories || []).map((cat) => {
                                const id = cat.categoryId || cat.categoryId;
                                const catName = cat.categoryName || cat.categoryName;
                                return (
                                    <option key={id} value={id}>
                                        {catName}
                                    </option>
                                );
                            })}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Kép URL</label>
                        <input
                            type="url"
                            value={img}
                            onChange={(e) => setImg(e.target.value)}
                            placeholder="https://example.com/image.jpg"
                        />
                    </div>

                    <div className="form-group">
                        <label>Leírás</label>
                        <textarea
                            rows={3}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        />
                    </div>

                    <div className="form-group">
                        <label>Allergének</label>
                        <div className="checkbox-grid">
                            {(allergens || []).map((allergen) => (
                                <label key={allergen.id} className="checkbox-label">
                                    <input
                                        type="checkbox"
                                        checked={selectedAllergenIds.includes(allergen.id)}
                                        onChange={() => handleAllergenToggle(allergen.id)}
                                    />
                                    {allergen.name}
                                </label>
                            ))}
                        </div>
                    </div>

                    <div className="modal-actions">
                        <button type="button" className="btn btn-secondary" onClick={onClose}>
                            Mégse
                        </button>
                        <button type="submit" className="btn btn-primary">
                            Mentés
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};