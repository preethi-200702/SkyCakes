import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiClient } from '../api/client';
import { useAuth } from './AuthContext';

const EMPTY_CART = { items: [], totalAmount: 0, itemCount: 0 };

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState(EMPTY_CART);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(EMPTY_CART);
      setError('');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const { data } = await apiClient.get('/cart');
      setCart(data.cart || EMPTY_CART);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addItem = async (productId, quantity = 1) => {
    setError('');
    const { data } = await apiClient.post('/cart/items', { productId, quantity });
    setCart(data.cart || EMPTY_CART);
    return data.cart;
  };

  const updateQuantity = async (productId, quantity) => {
    setError('');
    const { data } = await apiClient.put(`/cart/items/${productId}`, { quantity });
    setCart(data.cart || EMPTY_CART);
    return data.cart;
  };

  const removeItem = async (productId) => {
    setError('');
    const { data } = await apiClient.delete(`/cart/items/${productId}`);
    setCart(data.cart || EMPTY_CART);
    return data.cart;
  };

  const clearCart = async () => {
    setError('');
    const { data } = await apiClient.delete('/cart');
    setCart(data.cart || EMPTY_CART);
    return data.cart;
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        error,
        refreshCart,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
