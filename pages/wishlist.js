import Head from 'next/head';
import Link from 'next/link';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ProductCard from '../components/ProductCard';
import { useCart } from '../context/CartContext';
import products from '../data/products';
import styles from '../styles/Wishlist.module.css';

export default function Wishlist() {
  const { wishlist } = useCart();
  const wishProducts = products.filter(p => wishlist.includes(p.id));

  return (
    <>
      <Head><title>My Wishlist — ShopSwift</title></Head>
      <Navbar />

      <main className={styles.main}>
        <div className={styles.inner}>
          <h1 className={styles.title}>♡ My Wishlist</h1>

          {wishProducts.length === 0 ? (
            <div className={styles.empty}>
              <div className={styles.emptyIcon}>🤍</div>
              <h2>Your wishlist is empty</h2>
              <p>Save items you love by clicking the heart icon on any product.</p>
              <Link href="/" className={styles.shopBtn}>Discover Products →</Link>
            </div>
          ) : (
            <>
              <p className={styles.count}>{wishProducts.length} saved item{wishProducts.length > 1 ? 's' : ''}</p>
              <div className={styles.grid}>
                {wishProducts.map(p => <ProductCard key={p.id} product={p} />)}
              </div>
            </>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}
