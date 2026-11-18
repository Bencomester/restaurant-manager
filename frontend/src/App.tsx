import { useState, useEffect } from 'react';
import { HomePage } from './pages/customer/HomePage';
import { CartPage } from './pages/customer/CartPage';
import { ReservationPage } from './pages/customer/ReservationPage';
import { LoginPage } from './pages/customer/LoginPage';
import { RegisterPage } from './pages/customer/RegisterPage';
import { AdminPage } from './pages/admin/AdminPage';
import { Navbar } from './components/customer/Navbar';
import { authService } from './services/authService';
import { CartNotification } from './components/customer/CartNotification';
import type { CartItem } from './types/cart';
import type { MenuItemDto } from './types/menu';
import type { UserDto } from './types/auth';

const CART_KEY = 'flavoria_cart_items';

export type AppRoute = 'home' | 'cart' | 'reservation' | 'admin' | 'login' | 'register';

const getRoute = (): AppRoute => {
    const path = window.location.pathname.toLowerCase();
    const hash = window.location.hash.toLowerCase();

    // 1. Ha van hash a címben (pl. #register vagy #login), annak elsőbbsége van
    if (hash === '#admin' || hash.startsWith('#admin')) return 'admin';
    if (hash === '#reservation' || hash.startsWith('#reservation')) return 'reservation';
    if (hash === '#cart' || hash.startsWith('#cart')) return 'cart';
    if (hash === '#register' || hash.startsWith('#register')) return 'register';
    if (hash === '#login' || hash.startsWith('#login')) return 'login';
    if (hash === '#home') return 'home';

    // 2. Pathname-alapú ellenőrzés
    if (path.endsWith('/admin') || path === '/admin') return 'admin';
    if (path.endsWith('/reservation') || path === '/reservation') return 'reservation';
    if (path.endsWith('/cart') || path === '/cart') return 'cart';
    if (path.endsWith('/register') || path === '/register') return 'register';
    if (path.endsWith('/login') || path === '/login') return 'login';

    return 'home';
};

function App() {
    const [route, setRoute] = useState<AppRoute>(getRoute);
    const [, setCurrentUser] = useState<UserDto | null>(() => authService.getCachedUser());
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

    const navigate = (to: string) => {
        let destination = to;
        // Ha relatív hash-t kap (pl. '#register' vagy '#login'), akkor a gyökérhez fűzzük,
        // így nem lesz /login#register vagy /register#login hiba
        if (destination.startsWith('#')) {
            destination = '/' + destination;
        }
        window.history.pushState(null, '', destination);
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

    const handleLoginSuccess = (user: UserDto) => {
        setCurrentUser(user);
        navigate('/');
    };

    const handleRegisterSuccess = (user: UserDto) => {
        setCurrentUser(user);
        navigate('/');
    };

    if (route === 'admin') {
        return <AdminPage />;
    }

    if (route === 'login') {
        return (
            <LoginPage
                onSuccess={handleLoginSuccess}
                onNavigateRegister={() => navigate('/register')}
                onNavigateHome={() => navigate('/')}
            />
        );
    }

    if (route === 'register') {
        return (
            <RegisterPage
                onSuccess={handleRegisterSuccess}
                onNavigateLogin={() => navigate('/login')}
                onNavigateHome={() => navigate('/')}
            />
        );
    }

    const totalCount = cartItems.reduce((sum, ci) => sum + ci.quantity, 0);

    return (
        <div className="app-root">
            <Navbar
                cartCount={totalCount}
                onOpenCart={() => navigate('/cart')}
                onNavigateHome={() => navigate('/')}
                onNavigateReservation={() => navigate('/reservation')}
                onNavigateLogin={() => navigate('/login')}
                activePage={route === 'reservation' ? 'reservation' : route === 'cart' ? 'cart' : 'home'}
            />
            {route === 'reservation' ? (
                <ReservationPage onNavigateHome={() => navigate('/')} />
            ) : route === 'cart' ? (
                <CartPage
                    items={cartItems}
                    onUpdateQuantity={handleUpdateQuantity}
                    onRemoveItem={(id) => handleUpdateQuantity(id, 0)}
                    onClearCart={() => setCartItems([])}
                    onNavigateHome={() => navigate('/')}
                />
            ) : (
                <HomePage
                    onAddToCart={handleAddToCart}
                    onNavigateReservation={() => navigate('/reservation')}
                />
            )}

            {/* Kosárba helyezés felugró visszajelzés (Popup / Toast) */}
            <CartNotification
                item={notificationItem}
                onClose={() => setNotificationItem(null)}
                onGoToCart={() => {
                    setNotificationItem(null);
                    navigate('/cart');
                }}
            />
        </div>
    );
}

export default App;
