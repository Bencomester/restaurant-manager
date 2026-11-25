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

    if (hash === '#admin' || hash.startsWith('#admin')) return 'admin';
    if (hash === '#reservation' || hash.startsWith('#reservation')) return 'reservation';
    if (hash === '#cart' || hash.startsWith('#cart')) return 'cart';
    if (hash === '#register' || hash.startsWith('#register')) return 'register';
    if (hash === '#login' || hash.startsWith('#login')) return 'login';
    if (hash === '#home') return 'home';

    if (path.endsWith('/admin') || path === '/admin') return 'admin';
    if (path.endsWith('/reservation') || path === '/reservation') return 'reservation';
    if (path.endsWith('/cart') || path === '/cart') return 'cart';
    if (path.endsWith('/register') || path === '/register') return 'register';
    if (path.endsWith('/login') || path === '/login') return 'login';

    return 'home';
};

const checkUserIsAdmin = (user: UserDto | null): boolean => {
    if (!user) return false;

    const u = user as unknown as Record<string, unknown>;
    const rawRole =
        u.role ??
        (Array.isArray(u.roles) ? u.roles.join(',') : u.roles) ??
        u.authorities ??
        '';

    const roles = String(rawRole)
        .toUpperCase()
        .split(',')
        .map((r) => r.trim());

    return roles.includes('ADMIN') || roles.includes('ROLE_ADMIN');
};

function App() {
    const [route, setRoute] = useState<AppRoute>(getRoute);
    const [currentUser, setCurrentUser] = useState<UserDto | null>(() => authService.getCachedUser());
    const [adminVerified, setAdminVerified] = useState<boolean>(false);
    const [cartItems, setCartItems] = useState<CartItem[]>(() => {
        try {
            return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
        } catch {
            return [];
        }
    });
    const [notificationItem, setNotificationItem] = useState<MenuItemDto | null>(null);

    useEffect(() => {
        if (getRoute() === 'admin') return;
        authService.getCurrentUser().then((user) => setCurrentUser(user));
    }, []);
    const isAdmin = checkUserIsAdmin(currentUser);

    useEffect(() => {
        const handleLocationChange = () => {
            setCurrentUser(authService.getCachedUser());
            setRoute(getRoute());
        };
        window.addEventListener('popstate', handleLocationChange);
        window.addEventListener('hashchange', handleLocationChange);
        window.addEventListener('storage', handleLocationChange);
        return () => {
            window.removeEventListener('popstate', handleLocationChange);
            window.removeEventListener('hashchange', handleLocationChange);
            window.removeEventListener('storage', handleLocationChange);
        };
    }, []);

    // /admin védelem: jogosulatlan vagy lejárt munkamenet esetén visszairányítás a főoldalra
    useEffect(() => {
        if (route !== 'admin') {
            setAdminVerified(false);
            return;
        }

        if (!isAdmin) {
            window.history.replaceState(null, '', '/');
            setRoute('home');
            return;
        }

        let cancelled = false;
        authService.getCurrentUser().then((freshUser) => {
            if (cancelled) return;
            if (freshUser && checkUserIsAdmin(freshUser)) {
                setCurrentUser(freshUser);
                setAdminVerified(true);
            } else {
                localStorage.removeItem('flavoria_auth_user');
                setCurrentUser(null);
                setAdminVerified(false);
                window.history.replaceState(null, '', '/');
                setRoute('home');
            }
        });

        return () => {
            cancelled = true;
        };
    }, [route, isAdmin]);

    useEffect(() => {
        localStorage.setItem(CART_KEY, JSON.stringify(cartItems));
    }, [cartItems]);

    const navigate = (to: string) => {
        let destination = to;
        if (destination.startsWith('#')) {
            destination = '/' + destination;
        }
        window.history.pushState(null, '', destination);
        setCurrentUser(authService.getCachedUser());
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
        navigate(checkUserIsAdmin(user) ? '/admin' : '/');
    };

    const handleRegisterSuccess = (user: UserDto) => {
        setCurrentUser(user);
        navigate('/');
    };

    if (route === 'admin') {
        if (!isAdmin || !adminVerified) return null;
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
                <ReservationPage
                    currentUser={currentUser}
                    onUserUpdated={setCurrentUser}
                    onNavigateHome={() => navigate('/')}
                    onNavigateLogin={() => navigate('/login')}
                />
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
