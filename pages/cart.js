import { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useCart } from '../context/CartContext';
import styles from '../styles/Cart.module.css';

export default function Cart() {
  const { cartItems, removeFromCart, updateQty, cartTotal, coupon, applyCoupon, removeCoupon, discount } = useCart();
  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState('');
  const router = useRouter();

  const savings = cartItems.reduce((s, i) => s + (i.originalPrice - i.price) * i.qty, 0);
  const delivery = cartTotal > 999 ? 0 : 99;
  const finalTotal = cartTotal - discount + delivery;

  const handleApplyCoupon = () => {
    if (!couponInput.trim()) return;
    const result = applyCoupon(couponInput.trim());
    if (result.success) { setCouponMsg(`✅ Coupon applied: ${result.label}`); }
    else { setCouponMsg('❌ Invalid coupon code. Try SWIFT10, FLAT200 or SAVE15'); }
    setTimeout(() => setCouponMsg(''), 3000);
  };

  return (
    <>
      <Head><title>Your Cart — ShopSwift</title></Head>
      <Navbar />
      <main className={styles.main}>
        <div className={styles.inner}>
          <h1 className={styles.title}>🛒 Your Cart</h1>
          {cartItems.length === 0 ? (
            <div className={styles.emptyCart}>
              <div className={styles.emptyIcon}>🛒</div>
              <h2>Your cart is empty</h2>
              <p>Looks like you haven't added anything yet.</p>
              <Link href="/" className={styles.shopBtn}>Start Shopping →</Link>
            </div>
          ) : (
            <div className={styles.cartLayout}>
              <div className={styles.itemsList}>
                {cartItems.map(item => (
                  <div key={item.id} className={styles.cartItem}>
                    <img src={item.image} alt={item.name} className={styles.itemImg} onError={e => e.target.src='https://via.placeholder.com/80x80?text=IMG'} />
                    <div className={styles.itemInfo}>
                      <span className={styles.itemCat}>{item.category}</span>
                      <h3>{item.name}</h3>
                      <div className={styles.itemPrice}>
                        <span className={styles.price}>₹{item.price.toLocaleString()}</span>
                        <span className={styles.originalPrice}>₹{item.originalPrice.toLocaleString()}</span>
                      </div>
                    </div>
                    <div className={styles.itemActions}>
                      <div className={styles.qtyControl}>
                        <button onClick={() => updateQty(item.id, item.qty - 1)}>−</button>
                        <span>{item.qty}</span>
                        <button onClick={() => updateQty(item.id, item.qty + 1)}>+</button>
                      </div>
                      <span className={styles.itemTotal}>₹{(item.price * item.qty).toLocaleString()}</span>
                      <button className={styles.removeBtn} onClick={() => removeFromCart(item.id)}>✕ Remove</button>
                    </div>
                  </div>
                ))}
              </div>

              <div className={styles.summary}>
                <h2>Order Summary</h2>
                <div className={styles.summaryRow}><span>Subtotal ({cartItems.length} items)</span><span>₹{cartTotal.toLocaleString()}</span></div>
                <div className={styles.summaryRow}><span>You Save</span><span className={styles.savingsText}>−₹{savings.toLocaleString()}</span></div>
                {discount > 0 && (
                  <div className={styles.summaryRow}>
                    <span>Coupon ({coupon.code})</span>
                    <span className={styles.savingsText}>−₹{discount.toLocaleString()}</span>
                  </div>
                )}
                <div className={styles.summaryRow}>
                  <span>Delivery</span>
                  <span>{delivery === 0 ? <span className={styles.free}>FREE</span> : `₹${delivery}`}</span>
                </div>
                {delivery > 0 && <p className={styles.freeDeliveryNote}>Add ₹{(999 - cartTotal).toLocaleString()} more for free delivery</p>}
                <div className={styles.summaryDivider}></div>
                <div className={`${styles.summaryRow} ${styles.totalRow}`}><span>Total</span><span>₹{finalTotal.toLocaleString()}</span></div>

                <div className={styles.couponSection}>
                  {coupon ? (
                    <div className={styles.couponApplied}>
                      <span>🎟️ {coupon.code} — {coupon.label}</span>
                      <button onClick={() => { removeCoupon(); setCouponMsg(''); }}>Remove</button>
                    </div>
                  ) : (
                    <>
                      <div className={styles.couponRow}>
                        <input
                          type="text"
                          placeholder="Coupon code (SWIFT10)"
                          value={couponInput}
                          onChange={e => setCouponInput(e.target.value)}
                          onKeyDown={e => e.key === 'Enter' && handleApplyCoupon()}
                        />
                        <button onClick={handleApplyCoupon}>Apply</button>
                      </div>
                      {couponMsg && <p className={couponMsg.startsWith('✅') ? styles.couponSuccess : styles.couponError}>{couponMsg}</p>}
                    </>
                  )}
                </div>

                <button className={styles.checkoutBtn} onClick={() => router.push('/checkout')}>
                  Proceed to Checkout →
                </button>
                <Link href="/" className={styles.continueBtn}>← Continue Shopping</Link>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
