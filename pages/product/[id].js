import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { useState } from 'react';
import Navbar from '../../components/Navbar';
import ProductCard from '../../components/ProductCard';
import Footer from '../../components/Footer';
import products from '../../data/products';
import { useCart } from '../../context/CartContext';
import styles from '../../styles/ProductDetail.module.css';

export async function getStaticPaths() {
  return {
    paths: products.map(p => ({ params: { id: String(p.id) } })),
    fallback: false,
  };
}

export async function getStaticProps({ params }) {
  const product = products.find(p => p.id === Number(params.id)) || null;
  const related = products.filter(p => p.category === product?.category && p.id !== product?.id).slice(0, 4);
  return { props: { product, related } };
}

export default function ProductDetail({ product, related }) {
  const { addToCart, toggleWishlist, wishlist } = useCart();
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState('features');
  const [added, setAdded] = useState(false);

  if (!product) return <div>Product not found</div>;

  const isWishlisted = wishlist.includes(product.id);
  const discount = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);

  const handleAddToCart = () => {
    for (let i = 0; i < qty; i++) addToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const stars = (rating) =>
    Array.from({ length: 5 }, (_, i) => (
      <span key={i} className={i < Math.floor(rating) ? styles.starFilled : styles.starEmpty}>★</span>
    ));

  return (
    <>
      <Head>
        <title>{product.name} — ShopSwift</title>
      </Head>

      <Navbar />

      <main className={styles.main}>
        {/* Breadcrumb */}
        <div className={styles.breadcrumb}>
          <Link href="/">Home</Link> / <Link href="/">{product.category}</Link> / <span>{product.name}</span>
        </div>

        {/* Product Layout */}
        <div className={styles.productLayout}>
          {/* Image */}
          <div className={styles.imgSection}>
            <div className={styles.imgWrap}>
              {product.badge && <span className={styles.badge}>{product.badge}</span>}
              <img src={product.image} alt={product.name} className={styles.img} />
            </div>
            <div className={styles.thumbnailRow}>
              {[product.image, product.image, product.image].map((img, i) => (
                <img key={i} src={img} alt="" className={styles.thumbnail} />
              ))}
            </div>
          </div>

          {/* Details */}
          <div className={styles.detailSection}>
            <span className={styles.category}>{product.category}</span>
            <h1 className={styles.name}>{product.name}</h1>

            {/* Rating */}
            <div className={styles.ratingRow}>
              <div className={styles.stars}>{stars(product.rating)}</div>
              <span className={styles.ratingText}>{product.rating} out of 5 ({product.reviews} reviews)</span>
            </div>

            {/* Price */}
            <div className={styles.priceBlock}>
              <span className={styles.price}>₹{product.price.toLocaleString()}</span>
              <span className={styles.originalPrice}>₹{product.originalPrice.toLocaleString()}</span>
              <span className={styles.discount}>Save {discount}%</span>
            </div>

            <p className={styles.description}>{product.description}</p>

            {/* Features */}
            <div className={styles.featureGrid}>
              {product.features.map((f, i) => (
                <div key={i} className={styles.featureTag}>✓ {f}</div>
              ))}
            </div>

            {/* Quantity + Actions */}
            <div className={styles.actions}>
              <div className={styles.qtyControl}>
                <button onClick={() => setQty(q => Math.max(1, q - 1))}>−</button>
                <span>{qty}</span>
                <button onClick={() => setQty(q => q + 1)}>+</button>
              </div>

              <button
                className={`${styles.addBtn} ${added ? styles.addedBtn : ''}`}
                onClick={handleAddToCart}
              >
                {added ? '✓ Added to Cart!' : '🛒 Add to Cart'}
              </button>

              <button
                className={`${styles.wishBtn} ${isWishlisted ? styles.wishlisted : ''}`}
                onClick={() => toggleWishlist(product.id)}
              >
                {isWishlisted ? '❤️' : '🤍'}
              </button>
            </div>

            {/* Trust badges */}
            <div className={styles.trustRow}>
              <span>🚚 Free Delivery</span>
              <span>↩️ 7-Day Returns</span>
              <span>🔒 Secure Payment</span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className={styles.tabSection}>
          <div className={styles.tabBar}>
            {['features', 'description', 'reviews'].map(tab => (
              <button
                key={tab}
                className={`${styles.tab} ${activeTab === tab ? styles.tabActive : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
          <div className={styles.tabContent}>
            {activeTab === 'features' && (
              <ul className={styles.featureList}>
                {product.features.map((f, i) => <li key={i}>✓ {f}</li>)}
              </ul>
            )}
            {activeTab === 'description' && (
              <p className={styles.descText}>{product.description}</p>
            )}
            {activeTab === 'reviews' && (
              <div className={styles.reviewList}>
                {[
                  { name: 'Rahul M.', stars: 5, text: 'Absolutely love this product! Worth every rupee.' },
                  { name: 'Priya S.', stars: 4, text: 'Great quality. Delivery was fast and packaging was good.' },
                  { name: 'Amit K.', stars: 5, text: 'Exceeded my expectations. Will definitely buy again!' },
                ].map((r, i) => (
                  <div key={i} className={styles.review}>
                    <div className={styles.reviewHeader}>
                      <strong>{r.name}</strong>
                      <div>{Array.from({ length: r.stars }, (_, j) => <span key={j} className={styles.starFilled}>★</span>)}</div>
                    </div>
                    <p>{r.text}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div className={styles.relatedSection}>
            <h2 className={styles.relatedTitle}>You May Also Like</h2>
            <div className={styles.relatedGrid}>
              {related.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}
