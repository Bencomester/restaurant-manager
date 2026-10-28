import { useState, useEffect } from 'react';
import { HomePage } from './pages/customer/HomePage';
import { CartPage } from './pages/customer/CartPage';
import { Navbar } from './components/customer/Navbar';
import type { CartItem } from './types/cart';
import type { MenuItemDto } from './types/menu';

const CART_STORAGE_KEY = 'flavoria_cart_items';

function App() {
  const [currentPage, setCurrentPage] = useState<'home' | 'cart'>(() => {
    return window.location.hash === '#cart' ? 'cart' : 'home';
  });

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Böngésző előre/vissza és hash navigáció kezelése
  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === '#cart') {
        setCurrentPage('cart');
      } else {
        setCurrentPage('home');
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Kosár állapot mentése localStorage-ba
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch (e) {
      console.error('Nem sikerült menteni a kosarat localStorage-ba:', e);
    }
  }, [cartItems]);

  const handleNavigateHome = () => {
    window.location.hash = '#home';
    setCurrentPage('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateCart = () => {
    window.location.hash = '#cart';
    setCurrentPage('cart');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToCart = (item: MenuItemDto) => {
    setCartItems((prevItems) => {
      const existing = prevItems.find((ci) => ci.item.id === item.id);
      if (existing) {
        return prevItems.map((ci) =>
          ci.item.id === item.id ? { ...ci, quantity: ci.quantity + 1 } : ci
        );
      }
      return [...prevItems, { item, quantity: 1 }];
    });
  };

  const handleUpdateQuantity = (itemId: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      handleRemoveItem(itemId);
      return;
    }
    setCartItems((prevItems) =>
      prevItems.map((ci) =>
        ci.item.id === itemId ? { ...ci, quantity: newQuantity } : ci
      )
    );
  };

  const handleRemoveItem = (itemId: number) => {
    setCartItems((prevItems) => prevItems.filter((ci) => ci.item.id !== itemId));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const totalCartCount = cartItems.reduce((sum, ci) => sum + ci.quantity, 0);

  return (
    <div className="app-root">
      {/* 1. Globális Fejléc (élő kosár számlálóval és navigációval) */}
      <Navbar
        cartCount={totalCartCount}
        onOpenCart={handleNavigateCart}
        onNavigateHome={handleNavigateHome}
        activePage={currentPage}
      />

      {/* 2. Oldal megjelenítése a navigációs állapot alapján */}
      {currentPage === 'home' ? (
        <HomePage onAddToCart={handleAddToCart} />
      ) : (
        <CartPage
          items={cartItems}
          onUpdateQuantity={handleUpdateQuantity}
          onRemoveItem={handleRemoveItem}
          onClearCart={handleClearCart}
          onNavigateHome={handleNavigateHome}
        />
      )}
    </div>
  );
}

export default App;
