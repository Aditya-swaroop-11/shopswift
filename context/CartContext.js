import { createContext, useContext, useState } from 'react';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [orders, setOrders] = useState([]);
  const [coupon, setCoupon] = useState(null);

  const VALID_COUPONS = {
    'SWIFT10': { discount: 10, type: 'percent', label: '10% off' },
    'FLAT200': { discount: 200, type: 'flat', label: '₹200 off' },
    'SAVE15': { discount: 15, type: 'percent', label: '15% off' },
  };

  const addToCart = (product) => {
    setCartItems(prev => {
      const exists = prev.find(item => item.id === product.id);
      if (exists) {
        return prev.map(item =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const removeFromCart = (id) => {
    setCartItems(prev => prev.filter(item => item.id !== id));
  };

  const updateQty = (id, qty) => {
    if (qty < 1) return removeFromCart(id);
    setCartItems(prev => prev.map(item => item.id === id ? { ...item, qty } : item));
  };

  const toggleWishlist = (id) => {
    setWishlist(prev =>
      prev.includes(id) ? prev.filter(w => w !== id) : [...prev, id]
    );
  };

  const applyCoupon = (code) => {
    const c = VALID_COUPONS[code.toUpperCase()];
    if (c) { setCoupon({ code: code.toUpperCase(), ...c }); return { success: true, label: c.label }; }
    return { success: false };
  };

  const removeCoupon = () => setCoupon(null);

  const placeOrder = (orderData) => {
    const order = {
      id: 'SS' + Date.now(),
      items: [...cartItems],
      total: orderData.total,
      address: orderData.address,
      paymentMethod: orderData.paymentMethod,
      status: 'Confirmed',
      placedAt: new Date().toISOString(),
      tracking: [
        { status: 'Order Placed', time: new Date().toISOString(), done: true },
        { status: 'Processing', time: null, done: false },
        { status: 'Shipped', time: null, done: false },
        { status: 'Out for Delivery', time: null, done: false },
        { status: 'Delivered', time: null, done: false },
      ]
    };

    setOrders(prev => [order, ...prev]);
    setCartItems([]);
    setCoupon(null);

    console.log('[CartContext] Placing order:', order.id);
    fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order),
    })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) {
          console.error('[CartContext] API Error:', res.status, json)
          return
        }
        console.log('[CartContext] Order saved to Supabase:', json)
      })
      .catch((err) => {
        console.error('[CartContext] Failed to save order to Supabase:', err)
      })

    return order;
  };

  const cartCount = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const cartTotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);

  const discount = coupon
    ? coupon.type === 'percent'
      ? Math.round(cartTotal * coupon.discount / 100)
      : Math.min(coupon.discount, cartTotal)
    : 0;

  return (
    <CartContext.Provider value={{
      cartItems, addToCart, removeFromCart, updateQty,
      wishlist, toggleWishlist, cartCount, cartTotal,
      coupon, applyCoupon, removeCoupon, discount,
      orders, placeOrder
    }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
