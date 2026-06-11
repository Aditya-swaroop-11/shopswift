import { useState } from 'react';
import Link from 'next/link';
import { useCart } from '../context/CartContext';
import styles from '../styles/Navbar.module.css';

export default function Navbar({ onSearch }) {
  const { cartCount, orders } = useCart();
  const [searchVal, setSearchVal] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSearch = (e) => {
    setSearchVal(e.target.value);
    if (onSearch) onSearch(e.target.value);
  };

  return (
    <nav className={styles.navbar}>
      <div className={styles.navInner}>
        <Link href="/" className={styles.logo}>
          <span className={styles.logoIcon}>⚡</span>
          Shop<span className={styles.logoAccent}>Swift</span>
        </Link>
        <div className={styles.searchWrap}>
          <span className={styles.searchIcon}>🔍</span>
          <input
            type="text"
            placeholder="Search products..."
            value={searchVal}
            onChange={handleSearch}
            className={styles.searchInput}
          />
        </div>
        <div className={styles.navRight}>
          <Link href="/orders" className={styles.navBtn}>
            📦 Orders{orders?.length > 0 && <span className={styles.orderBadge}>{orders.length}</span>}
          </Link>
          <Link href="/wishlist" className={styles.navBtn}>♡ Wishlist</Link>
          <Link href="/cart" className={styles.cartBtn}>
            🛒 Cart
            {cartCount > 0 && <span className={styles.badge}>{cartCount}</span>}
          </Link>
          <button className={styles.hamburger} onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>
      {menuOpen && (
        <div className={styles.mobileMenu}>
          <input type="text" placeholder="Search products..." value={searchVal} onChange={handleSearch} className={styles.mobileSearch} />
          <Link href="/orders" onClick={() => setMenuOpen(false)}>📦 Orders</Link>
          <Link href="/wishlist" onClick={() => setMenuOpen(false)}>♡ Wishlist</Link>
          <Link href="/cart" onClick={() => setMenuOpen(false)}>🛒 Cart ({cartCount})</Link>
        </div>
      )}
    </nav>
  );
}
