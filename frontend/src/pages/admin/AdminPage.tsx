import React, { useState, useEffect, useCallback } from 'react';
import { AdminNavbar } from '../../components/admin/AdminNavbar';
import { menuService } from '../../services/menuService';
import type { MenuItemDto, CategorySummary, AllergenDto } from '../../types/menu';
import { ItemFormModal } from '../../components/admin/ItemFormModal';
import { userAdminService, type AdminUserDto, type UserRole } from '../../services/userAdminService';
import { UserTable } from '../../components/admin/UserTable';
import { authService } from '../../services/authService';
import './AdminPage.css';
import { ApiHttpError} from "../../services/api.ts";

const FALLBACK_FOOD_IMG =
    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80';

export const AdminPage: React.FC = () => {
    const [menuItems, setMenuItems] = useState<MenuItemDto[]>([]);
    const [categories, setCategories] = useState<CategorySummary[]>([]);
    const [allergens, setAllergens] = useState<AllergenDto[]>([]);
    const [users, setUsers] = useState<AdminUserDto[]>([]);

    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const [activeTab, setActiveTab] = useState<'menu' | 'users'>('menu');
    const [isItemModalOpen, setIsItemModalOpen] = useState<boolean>(false);
    const [editingItem, setEditingItem] = useState<MenuItemDto | null>(null);

    const currentUser = authService.getCachedUser();

    // Hibaüzenet automatikus eltüntetése 5 másodperc után
    useEffect(() => {
        if (!error) return;
        const timer = setTimeout(() => {
            setError(null);
        }, 5000);
        return () => clearTimeout(timer);
    }, [error]);

    // 1. Összes adat (ételek, kategóriák, allergének, felhasználók) betöltése
    const loadData = useCallback(async () => {
        setError(null);
        try {
            const [itemsData, categoriesData, allergensData, usersData] = await Promise.all([
                menuService.getAllMenuItems(),
                menuService.getCategories(),
                menuService.getAllergens(),
                userAdminService.getAllUsers(),
            ]);
            setMenuItems(itemsData);
            setCategories(categoriesData);
            setAllergens(allergensData);
            setUsers(usersData);
        } catch (err) {
            console.error('Hiba az adatok betöltésekor:', err);
            const msg = err instanceof Error ? err.message : '';
            if (
                (err instanceof ApiHttpError && (err.status === 401 || err.status === 403)) ||
                msg.includes('401') ||
                msg.includes('403')
            ) {
                await authService.logout();
                window.location.href = '/';
                return;
            }
            setError('Nem sikerült betölteni az adatokat a szerverről.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        setLoading(true);
        void loadData();
    }, [loadData]);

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
        try {
            setError(null);
            if (itemData.id) {
                await menuService.updateMenuItem(itemData.id, itemData);
            } else {
                await menuService.createMenuItem(itemData);
            }
            await loadData();
        } catch (err) {
            console.error('Mentési hiba:', err);
            setError(err instanceof Error ? err.message : 'Nem sikerült menteni az ételt a szerverre.');
        }
    };

    // 5. Étel státusz váltása (Aktív / Inaktív)
    const handleToggleActive = async (item: MenuItemDto) => {
        const updatedStatus = !item.active;
        setMenuItems((prev) =>
            prev.map((i) => (i.id === item.id ? { ...i, active: updatedStatus } : i))
        );

        try {
            setError(null);
            await menuService.toggleItemStatus(item);
            await loadData();
        } catch (err) {
            console.error('Sikertelen állapotváltás:', err);
            setError(err instanceof Error ? err.message : 'Nem sikerült módosítani az étel státuszát.');
            await loadData();
        }
    };

    // 6. Étel törlése
    const handleDeleteItem = async (id: number) => {
        if (!window.confirm('Biztosan törölni szeretnéd ezt az ételt?')) return;

        try {
            setError(null);
            await menuService.deleteMenuItem(id);
            await loadData();
        } catch (err) {
            console.error('Törlési hiba:', err);
            const targetItem = menuItems.find((i) => i.id === id);

            if (targetItem && targetItem.active) {
                const shouldInactivate = window.confirm(
                    'Ez az étel már szerepel korábbi rendelésben, ezért nem törölhető véglegesen.\n\nSzeretnéd inkább inaktiválni, hogy ne jelenjen meg a vendégeknek?'
                );
                if (shouldInactivate) {
                    try {
                        await menuService.toggleItemStatus(targetItem);
                        await loadData();
                        return;
                    } catch {
                        setError('Nem sikerült inaktiválni az ételt.');
                        return;
                    }
                }
            }

            setError(
                'Ez az étel már szerepel korábbi rendelésben, ezért nem törölhető véglegesen.'
            );
        }
    };

    // 7. Felhasználó szerepkörének módosítása
    const handleRoleChange = async (userId: number, newRole: UserRole) => {
        try {
            setError(null);
            await userAdminService.updateUserRole(userId, newRole);
            await loadData();
        } catch (err) {
            console.error('Szerepkör módosítási hiba:', err);
            const msg = err instanceof Error ? err.message : '';
            setError(
                !msg || msg === '[object Object]'
                    ? 'Nem sikerült módosítani a szerepkört.'
                    : msg
            );
        }
    };

    // 8. Felhasználó törlése
    const handleDeleteUser = async (userId: number, username: string) => {
        if (!window.confirm(`Biztosan törölni szeretnéd a(z) "${username}" felhasználót?`)) return;

        try {
            setError(null);
            await userAdminService.deleteUser(userId);
            await loadData();
        } catch (err) {
            console.error('Felhasználó törlési hiba:', err);
            const msg = err instanceof Error ? err.message : '';
            const lowerMsg = msg.toLowerCase();

            if (
                !msg ||
                msg === '[object Object]' ||
                lowerMsg.includes('cannot delete') ||
                lowerMsg.includes('constraint') ||
                lowerMsg.includes('order') ||
                msg.includes('500') ||
                msg.includes('23503')
            ) {
                setError(
                    `A(z) "${username}" felhasználó nem törölhető, mert már tartozik hozzá korábbi rendelés az adatbázisban.`
                );
            } else {
                setError(`Nem sikerült törölni a(z) "${username}" felhasználót: ${msg}`);
            }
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
                        <h1>{activeTab === 'menu' ? 'Étlap Kezelése' : 'Felhasználók Kezelése'}</h1>
                        <p>
                            {activeTab === 'menu'
                                ? 'Ételek, árak, kategóriák és allergének karbantartása'
                                : 'Regisztrált fiókok, jogosultságok és szerepkörök kezelése'}
                        </p>
                    </div>
                    {activeTab === 'menu' && (
                        <div className="admin-header-actions">
                            <button className="btn btn-primary" onClick={handleOpenCreateModal}>
                                + Új étel
                            </button>
                            <button
                                className="btn btn-secondary"
                                onClick={() => alert('Kategória modal nyitása')}
                            >
                                + Új kategória
                            </button>
                        </div>
                    )}
                </header>

                {/* Fülváltó sáv (Ételek / Felhasználók) */}
                <div
                    className="admin-tabs"
                    style={{
                        display: 'flex',
                        gap: '12px',
                        marginBottom: '20px',
                        borderBottom: '2px solid #e5e7eb',
                        paddingBottom: '12px',
                    }}
                >
                    <button
                        type="button"
                        className={`btn ${activeTab === 'menu' ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setActiveTab('menu')}
                    >
                        Ételek ({menuItems.length})
                    </button>
                    <button
                        type="button"
                        className={`btn ${activeTab === 'users' ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setActiveTab('users')}
                    >
                        Felhasználók ({users.length})
                    </button>
                </div>

                {loading && (
                    <div className="admin-loading">
                        <span className="loading-spinner"></span>
                        <p>Adatok betöltése...</p>
                    </div>
                )}

                {error && <div className="admin-error">{error}</div>}

                {!loading && activeTab === 'menu' && (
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
                                    <td>{item.category?.categoryName || '—'}</td>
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
                                            <span
                                                className={`badge ${
                                                    item.active ? 'badge-active' : 'badge-inactive'
                                                }`}
                                            >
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
                                                className={`btn-icon ${
                                                    item.active ? 'btn-warn' : 'btn-success'
                                                }`}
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

                {!loading && activeTab === 'users' && (
                    <UserTable
                        users={users}
                        currentUsername={currentUser?.username}
                        onRoleChange={handleRoleChange}
                        onDeleteUser={handleDeleteUser}
                    />
                )}
            </main>
        </div>
    );
};