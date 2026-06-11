import Link from 'next/link';
import { useCart } from '../context/CartContext';
import styles from '../styles/ProductCard.module.css';

export default function ProductCard({ product }) {
  const { addToCart, toggleWishlist, wishlist } = useCart();
  const isWishlisted = wishlist.includes(product.id);
  const discount = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);

  const stars = (rating) => Array.from({ length: 5 }, (_, i) => (
    <span key={i} className={i < Math.floor(rating) ? styles.starFilled : styles.starEmpty}>★</span>
  ));

  return (
    <div className={styles.card}>
      {product.badge && (
        <span className={`${styles.badge} ${styles[product.badge.toLowerCase().replace(/\s/g,'')]}`}>
          {product.badge}
        </span>
      )}
      <button
        className={`${styles.wishBtn} ${isWishlisted ? styles.wishlisted : ''}`}
        onClick={() => toggleWishlist(product.id)}
      >
        {isWishlisted ? '❤️' : '🤍'}
      </button>
      <Link href={`/product/${product.id}`}>
        <div className={styles.imgWrap}>
          <img
            src={product.image}
            alt={product.name}
            className={styles.img}
            onError={e => {
              e.target.onerror = null;
              e.target.src = `https://placehold.co/400x400/F3F4F6/6C3EF4?text=${encodeURIComponent(product.name.split(' ')[0])}`;
            }}
            loading="lazy"
          />
          <div className={styles.imgOverlay}>
            <span>View Details →</span>
          </div>
        </div>
      </Link>
      <div className={styles.info}>
        <span className={styles.category}>{product.category}</span>
        <Link href={`/product/${product.id}`}>
          <h3 className={styles.name}>{product.name}</h3>
        </Link>
        <div className={styles.ratingRow}>
          <div className={styles.stars}>{stars(product.rating)}</div>
          <span className={styles.ratingText}>{product.rating} ({product.reviews})</span>
        </div>
        <div className={styles.priceRow}>
          <span className={styles.price}>₹{product.price.toLocaleString()}</span>
          <span className={styles.originalPrice}>₹{product.originalPrice.toLocaleString()}</span>
          <span className={styles.discount}>{discount}% off</span>
        </div>
        <button className={styles.cartBtn} onClick={() => addToCart(product)}>
          <span>🛒</span> Add to Cart
        </button>
      </div>
    </div>
  );
}
