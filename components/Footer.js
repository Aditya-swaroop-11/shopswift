import { useState } from 'react';
import Link from 'next/link';
import styles from '../styles/Footer.module.css';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subStatus, setSubStatus] = useState('');

  const handleSubscribe = async () => {
    if (!email || !email.includes('@')) { setSubStatus('error'); return; }
    // Simulate sending confirmation (in real app, API call here)
    setSubStatus('loading');
    await new Promise(r => setTimeout(r, 1000));
    setSubStatus('success');
    setEmail('');
    setTimeout(() => setSubStatus(''), 4000);
  };

  const scrollToCategory = (cat) => {
    // Navigate to home with category
    window.location.href = `/?cat=${cat}#products`;
  };

  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <div className={styles.footerGrid}>
          <div className={styles.footerBrand}>
            <Link href="/" className={styles.logoLink}>
              <h2 className={styles.logo}>⚡ ShopSwift</h2>
            </Link>
            <p>Your fastest way to shop smarter. Quality products, unbeatable prices, lightning delivery.</p>
            <div className={styles.socials}>
              <a href="https://instagram.com" target="_blank" rel="noreferrer">📸 Instagram</a>
              <a href="https://twitter.com" target="_blank" rel="noreferrer">🐦 Twitter</a>
              <a href="https://facebook.com" target="_blank" rel="noreferrer">👥 Facebook</a>
            </div>
          </div>

          <div className={styles.footerLinks}>
            <h4>Shop</h4>
            <button onClick={() => scrollToCategory('Electronics')}>💻 Electronics</button>
            <button onClick={() => scrollToCategory('Fashion')}>👗 Fashion</button>
            <button onClick={() => scrollToCategory('Home')}>🏠 Home & Living</button>
            <button onClick={() => scrollToCategory('Sports')}>🏃 Sports</button>
          </div>

          <div className={styles.footerLinks}>
            <h4>Help</h4>
            <Link href="/orders">📦 Track Order</Link>
            <a href="#">↩️ Returns</a>
            <a href="#">❓ FAQs</a>
            <a href="#">📞 Contact Us</a>
          </div>

          <div className={styles.footerNewsletter}>
            <h4>Get Deals First</h4>
            <p>Subscribe for exclusive offers straight to your inbox.</p>
            <div className={styles.newsletterRow}>
              <input
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSubscribe()}
              />
              <button onClick={handleSubscribe} disabled={subStatus === 'loading'}>
                {subStatus === 'loading' ? '...' : 'Subscribe'}
              </button>
            </div>
            {subStatus === 'success' && (
              <p className={styles.subSuccess}>✅ Confirmation sent to your email!</p>
            )}
            {subStatus === 'error' && (
              <p className={styles.subError}>⚠️ Please enter a valid email.</p>
            )}
          </div>
        </div>

        <div className={styles.footerBottom}>
          <p>© 2024 ShopSwift. All rights reserved.</p>
          <div className={styles.payments}>
            <span>💳 Visa</span>
            <span>💳 Mastercard</span>
            <span>📱 UPI</span>
            <span>💰 COD</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
