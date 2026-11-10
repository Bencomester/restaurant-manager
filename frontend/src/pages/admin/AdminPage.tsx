import React, { useState, useEffect } from 'react';
import { AdminNavbar } from '../../components/admin/AdminNavbar';
import { menuService } from '../../services/menuService';
import type { MenuItemDto, CategorySummary, AllergenDto } from '../../types/menu';
import { ItemFormModal } from '../../components/admin/ItemFormModal';
import './AdminPage.css';

const FALLBACK_FOOD_IMG =
    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80';

export const AdminPage: React.FC = () => {
    const [menuItems, setMenuItems] = useState<MenuItemDto[]>([]);
    const [categories, setCategories] = useState<CategorySummary[]>([]);
    const [allergens, setAllergens] = useState<AllergenDto[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const [isItemModalOpen, setIsItemModalOpen] = useState<boolean>(false);
    const [editingItem, setEditingItem] = useState<MenuItemDto | null>(null);

    // 1. Adatok betöltése a menuService-en keresztül (isMounted mintával)
    useEffect(() => {
        let isMounted = true;
        setLoading(true);

        Promise.allSettled([
            menuService.getAllMenuItems ? menuService.getAllMenuItems() : fetch('/api/menu').then((r) => r.json()),
            menuService.getCategories ? menuService.getCategories() : fetch('/api/categories').then((r) => r.json()),
            menuService.getAllergens ? menuService.getAllergens() : fetch('/api/allergens').then((r) => r.json()),
        ])
            .then(([menuRes, catRes, allergenRes]) => {
                if (!isMounted) return;

                if (menuRes.status === 'fulfilled') setMenuItems(menuRes.value || []);
                if (catRes.status === 'fulfilled') setCategories(catRes.value || []);
                if (allergenRes.status === 'fulfilled') setAllergens(allergenRes.value || []);

                setLoading(false);
            })
            .catch((err) => {
                console.error('Hiba az adatok betöltésekor:', err);
                if (isMounted) {
                    setError('Nem sikerült betölteni a menü adatait.');
                    setLoading(false);
                }
            });

        return () => {
            isMounted = false;
        };
    }, []);

    // 2. Segédfüggvények (Ár formázás és Kép fallback)
    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('hu-HU').format(price) + ' Ft';
    };

    const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
        const target = e.currentTarget;
        if (target.src !== FALLBACK_FOOD_IMG) {
            target.src = FALLBACK_FOOD_IMG;
        }
    };

    // 3. Modal nyitó kezelők
    const handleOpenCreateModal = () => {
        setEditingItem(null);
        setIsItemModalOpen(true);
    };

    const handleOpenEditModal = (item: MenuItemDto) => {
        setEditingItem(item);
        setIsItemModalOpen(true);
    };

    // 4. Étel mentése (Új / Szerkesztés)
    const handleSaveItem = async (itemData: Partial<MenuItemDto>) => {
        if (itemData.id) {
            // Szerkesztés (PUT)
            setMenuItems((prev) =>
                prev.map((i) => (i.id === itemData.id ? ({ ...i, ...itemData } as MenuItemDto) : i))
            );

            try {
                if (menuService.updateMenuItem) {
                    await menuService.updateMenuItem(itemData.id, itemData);
                }
            } catch (err) {
                console.warn('Backend frissítés nem sikerült, de a felületen frissült:', err);
            }
        } else {
            // Új étel felvétele (POST)
            const newItem: MenuItemDto = {
                id: Date.now(), // Helyi ideiglenes ID
                name: itemData.name || '',
                price: Number(itemData.price) || 0,
                description: itemData.description || '',
                img: itemData.img || '',
                active: true,
                category: itemData.category,
                allergens: itemData.allergens || [],
            };

            setMenuItems((prev) => [newItem, ...prev]);

            try {
                if (menuService.createMenuItem) {
                    await menuService.createMenuItem(itemData);
                }
            } catch (err) {
                console.warn('Backend mentés nem sikerült, de a felületen hozzáadva:', err);
            }
        }
    };

    // 5. Status toggle (Aktív / Inaktív)
    const handleToggleActive = async (item: MenuItemDto) => {
        const updatedStatus = !item.active;

        // Azonnal frissítjük a helyi state-et:
        setMenuItems((prev) =>
            prev.map((i) => (i.id === item.id ? { ...i, active: updatedStatus } : i))
        );

        // Próbáljuk beküldeni a backendre (ha nincs kész, csendben elkapjuk):
        try {
            if (menuService.toggleItemStatus) {
                await menuService.toggleItemStatus(item.id, updatedStatus);
            }
        } catch (err) {
            console.warn('Backend státuszváltás nem sikerült, de a felületen frissült:', err);
        }
    };

    // 6. Törlés
    const handleDeleteItem = async (id: number) => {
        if (!window.confirm('Biztosan törölni szeretnéd ezt az ételt?')) return;

        setMenuItems((prev) => prev.filter((i) => i.id !== id));

        try {
            if (menuService.deleteMenuItem) {
                await menuService.deleteMenuItem(id);
            }
        } catch (err) {
            console.error('Sikertelen törlés:', err);
        }
    };

    return (
        <div className="admin-page">
            <AdminNavbar />

            <ItemFormModal
                isOpen={isItemModalOpen}
                onClose={() => setIsItemModalOpen(false)}
                onSave={handleSaveItem}
                initialData={editingItem}
                categories={categories}
                allergens={allergens}
            />

            <main className="admin-container">
                <header className="admin-header">
                    <div>
                        <h1>Étlap Kezelése</h1>
                        <p>Ételek, árak, kategóriák és allergének karbantartása</p>
                    </div>
                    <div className="admin-header-actions">
                        <button className="btn btn-primary" onClick={handleOpenCreateModal}>
                            + Új étel
                        </button>
                        <button className="btn btn-secondary" onClick={() => alert('Kategória modal nyitása')}>
                            + Új kategória
                        </button>
                    </div>
                </header>

                {loading && (
                    <div className="admin-loading">
                        <span className="loading-spinner"></span>
                        <p>Adatok betöltése...</p>
                    </div>
                )}

                {error && <div className="admin-error">{error}</div>}

                {!loading && (
                    <div className="table-responsive">
                        <table className="admin-table">
                            <thead>
                            <tr>
                                <th>Kép</th>
                                <th>Név</th>
                                <th>Kategória</th>
                                <th>Ár</th>
                                <th>Allergének</th>
                                <th>Státusz</th>
                                <th>Műveletek</th>
                            </tr>
                            </thead>
                            <tbody>
                            {menuItems.map((item) => (
                                <tr key={item.id} className={!item.active ? 'row-inactive' : ''}>
                                    <td>
                                        <img
                                            src={item.img || FALLBACK_FOOD_IMG}
                                            alt={item.name}
                                            className="item-thumb"
                                            onError={handleImageError}
                                        />
                                    </td>
                                    <td className="font-weight-bold">{item.name}</td>
                                    <td>{item.category?.categoryName || item.category?.categoryName || '—'}</td>
                                    <td>{formatPrice(item.price)}</td>
                                    <td>
                                        <div className="badge-list">
                                            {item.allergens && item.allergens.length > 0 ? (
                                                item.allergens.map((a) => (
                                                    <span key={a.id} className="badge badge-allergen">
                              {a.name}
                            </span>
                                                ))
                                            ) : (
                                                <span className="text-muted">Nincs</span>
                                            )}
                                        </div>
                                    </td>
                                    <td>
                      <span className={`badge ${item.active ? 'badge-active' : 'badge-inactive'}`}>
                        {item.active ? 'Aktív' : 'Inaktív'}
                      </span>
                                    </td>
                                    <td>
                                        <div className="action-buttons">
                                            <button
                                                className="btn-icon"
                                                title="Szerkesztés"
                                                onClick={() => handleOpenEditModal(item)}
                                            >
                                                ✏️
                                            </button>
                                            <button
                                                className={`btn-icon ${item.active ? 'btn-warn' : 'btn-success'}`}
                                                title={item.active ? 'Inaktiválás' : 'Aktiválás'}
                                                onClick={() => handleToggleActive(item)}
                                            >
                                                {item.active ? '👁️‍🗨️' : '👁️'}
                                            </button>
                                            <button
                                                className="btn-icon btn-danger"
                                                title="Törlés"
                                                onClick={() => handleDeleteItem(item.id)}
                                            >
                                                🗑️
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </main>
        </div>
    );
};