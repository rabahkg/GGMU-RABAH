import React, { createContext, useState, useContext, useEffect } from 'react';

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('mufc_cart');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });
  const [purchaseHistory, setPurchaseHistory] = useState([]);

  useEffect(() => {
    localStorage.setItem('mufc_cart', JSON.stringify(cartItems));
  }, [cartItems]);


  const addToCart = (item) => {
    // Check if it already exists, maybe increment quantity if we want, but for now just push
    setCartItems(prev => [...prev, { ...item, cartId: Date.now() + Math.random() }]);
  };

  const removeFromCart = (cartId) => {
    setCartItems(prev => prev.filter(item => item.cartId !== cartId));
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const checkoutCart = (cartItems, paymentDetails) => {
    const order = {
      id: `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
      date: new Date().toISOString(),
      items: cartItems,
      total: cartItems.reduce((acc, item) => acc + item.price, 0),
      paymentDetails
    };
    setPurchaseHistory(prev => [order, ...prev]);
    clearCart();
    return order;
  };

  return (
    <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, clearCart, checkoutCart, purchaseHistory }}>
      {children}
    </CartContext.Provider>
  );
};
