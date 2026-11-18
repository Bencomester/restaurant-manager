import { useState, useEffect } from 'react';
import { HomePage } from './pages/customer/HomePage';
import { CartPage } from './pages/customer/CartPage';
import { AdminPage } from './pages/admin/AdminPage';
import { Navbar } from './components/customer/Navbar';
import { CartNotification } from './components/customer/CartNotification';
import type { CartItem } from './types/cart';
import type { MenuItemDto } from './types/menu';

const CART_KEY = 'flavoria_cart_items';

const getRoute = (): 'home' | 'cart' | 'admin' => {
    const path = window.location.pathname.toLowerCase();
    const hash = window.location.hash.toLowerCase();
    if (path.startsWith('/admin') || hash === '#admin') return 'admin';
    if (path.startsWith('/cart') || hash === '#cart') return 'cart';
    return 'home';
};

function App() {
    const [route, setRoute] = useState<'home' | 'cart' | 'admin'>(getRoute);
    const [cartItems, setCartItems] = useState<CartItem[]>(() => {
        try {
            return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
        } catch {
            return [];
        }
    });
    const [notificationItem, setNotificationItem] = useState<MenuItemDto | null>(null);

    useEffect(() => {
        const handleLocationChange = () => setRoute(getRoute());
        window.addEventListener('popstate', handleLocationChange);
        window.addEventListener('hashchange', handleLocationChange);
        return () => {
            window.removeEventListener('popstate', handleLocationChange);
            window.removeEventListener('hashchange', handleLocationChange);
        };
    }, []);

    useEffect(() => {
        localStorage.setItem(CART_KEY, JSON.stringify(cartItems));
    }, [cartItems]);

    const navigate = (path: string) => {
        window.history.pushState(null, '', path);
        setRoute(getRoute());
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleAddToCart = (item: MenuItemDto) => {
        setCartItems((prev) => {
            const existing = prev.find((ci) => ci.item.id === item.id);
            return existing
                ? prev.map((ci) => (ci.item.id === item.id ? { ...ci, quantity: ci.quantity + 1 } : ci))
                : [...prev, { item, quantity: 1 }];
        });
        setNotificationItem(item);
    };

    const handleUpdateQuantity = (itemId: number, qty: number) => {
        setCartItems((prev) =>
            qty <= 0
                ? prev.filter((ci) => ci.item.id !== itemId)
                : prev.map((ci) => (ci.item.id === itemId ? { ...ci, quantity: qty } : ci))
        );
    };

    if (route === 'admin') {
        return <AdminPage />;
    }

    const totalCount = cartItems.reduce((sum, ci) => sum + ci.quantity, 0);

    return (
        <div className="app-root">
            <Navbar
                cartCount={totalCount}
                onOpenCart={() => navigate('#cart')}
                onNavigateHome={() => navigate('/')}
                activePage={route === 'cart' ? 'cart' : 'home'}
            />
            {route === 'cart' ? (
                <CartPage
                    items={cartItems}
                    onUpdateQuantity={handleUpdateQuantity}
                    onRemoveItem={(id) => handleUpdateQuantity(id, 0)}
                    onClearCart={() => setCartItems([])}
                    onNavigateHome={() => navigate('/')}
                />
            ) : (
                <HomePage onAddToCart={handleAddToCart} />
            )}

            {/* Kosárba helyezés felugró visszajelzés (Popup / Toast) */}
            <CartNotification
                item={notificationItem}
                onClose={() => setNotificationItem(null)}
                onGoToCart={() => {
                    setNotificationItem(null);
                    navigate('#cart');
                }}
            />
        </div>
    );
}

export default App;