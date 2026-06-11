import { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useCart } from '../context/CartContext';
import styles from '../styles/Orders.module.css';

const STATUS_STEPS = ['Order Placed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered'];

export default function Orders() {
  const { orders } = useCart();
  const router = useRouter();
  const [newOrderId, setNewOrderId] = useState(null);
  const [expandedOrder, setExpandedOrder] = useState(null);

  useEffect(() => {
    if (router.query.new) {
      setNewOrderId(router.query.new);
      setExpandedOrder(router.query.new);
    }
  }, [router.query]);

  const getStatusIndex = (tracking) => {
    let last = 0;
    tracking.forEach((t, i) => { if (t.done) last = i; });
    return last;
  };

  const formatDate = (iso) => {
    if (!iso) return '—';
    return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <>
      <Head><title>My Orders — ShopSwift</title></Head>
      <Navbar />
      <main className={styles.main}>
        <div className={styles.inner}>
          <div className={styles.header}>
            <h1>📦 My Orders</h1>
            <Link href="/" className={styles.shopBtn}>Continue Shopping →</Link>
          </div>

          {newOrderId && (
            <div className={styles.successBanner}>
              <span className={styles.successIcon}>🎉</span>
              <div>
                <strong>Order Placed Successfully!</strong>
                <p>Your order #{newOrderId} has been confirmed. You'll receive updates shortly.</p>
              </div>
            </div>
          )}

          {orders.length === 0 ? (
            <div className={styles.empty}>
              <div className={styles.emptyIcon}>📦</div>
              <h2>No orders yet</h2>
              <p>Your orders will appear here after you make a purchase.</p>
              <Link href="/" className={styles.shopBtn}>Start Shopping →</Link>
            </div>
          ) : (
            <div className={styles.ordersList}>
              {orders.map(order => {
                const statusIdx = getStatusIndex(order.tracking);
                const isExpanded = expandedOrder === order.id;
                return (
                  <div key={order.id} className={`${styles.orderCard} ${newOrderId === order.id ? styles.newOrder : ''}`}>
                    <div className={styles.orderHeader} onClick={() => setExpandedOrder(isExpanded ? null : order.id)}>
                      <div className={styles.orderMeta}>
                        <span className={styles.orderId}>#{order.id}</span>
                        <span className={styles.orderDate}>{formatDate(order.placedAt)}</span>
                      </div>
                      <div className={styles.orderStatus}>
                        <span className={`${styles.statusBadge} ${styles[`status_${order.tracking[statusIdx].status.replace(/\s+/g,'_')}`]}`}>
                          {order.tracking[statusIdx].status}
                        </span>
                        <span className={styles.orderTotal}>₹{order.total.toLocaleString()}</span>
                        <span className={styles.expandIcon}>{isExpanded ? '▲' : '▼'}</span>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className={styles.orderBody}>
                        {/* Tracking */}
                        <div className={styles.trackingSection}>
                          <h4>Order Tracking</h4>
                          <div className={styles.trackingBar}>
                            {STATUS_STEPS.map((s, i) => (
                              <div key={s} className={`${styles.trackStep} ${i <= statusIdx ? styles.trackDone : ''}`}>
                                <div className={styles.trackDot}>{i <= statusIdx ? '✓' : i + 1}</div>
                                <span>{s}</span>
                                {i < STATUS_STEPS.length - 1 && <div className={styles.trackLine}></div>}
                              </div>
                            ))}
                          </div>
                          <div className={styles.trackDetails}>
                            {order.tracking.map((t, i) => (
                              <div key={i} className={`${styles.trackEvent} ${t.done ? styles.trackEventDone : ''}`}>
                                <div className={styles.trackEventDot}>{t.done ? '●' : '○'}</div>
                                <div>
                                  <span className={styles.trackEventStatus}>{t.status}</span>
                                  <span className={styles.trackEventTime}>{t.time ? formatDate(t.time) : 'Pending'}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Items */}
                        <div className={styles.itemsSection}>
                          <h4>Items Ordered</h4>
                          {order.items.map(item => (
                            <div key={item.id} className={styles.orderItem}>
                              <img src={item.image} alt={item.name} onError={e => e.target.src='https://via.placeholder.com/56'} />
                              <div className={styles.orderItemInfo}>
                                <span>{item.name}</span>
                                <span className={styles.orderItemCat}>{item.category} • Qty: {item.qty}</span>
                              </div>
                              <span className={styles.orderItemPrice}>₹{(item.price * item.qty).toLocaleString()}</span>
                            </div>
                          ))}
                        </div>

                        {/* Address */}
                        <div className={styles.addressSection}>
                          <h4>Delivery Address</h4>
                          <p>{order.address.name} • {order.address.phone}</p>
                          <p>{order.address.address}, {order.address.city}, {order.address.state} — {order.address.pincode}</p>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
