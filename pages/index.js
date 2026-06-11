import { useState, useMemo, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Navbar from '../components/Navbar';
import ProductCard from '../components/ProductCard';
import Footer from '../components/Footer';
import products from '../data/products';
import styles from '../styles/Home.module.css';

const CATEGORIES = ['All', 'Electronics', 'Fashion', 'Home', 'Sports'];
const SORT_OPTIONS = [
  { label: 'Featured', value: 'featured' },
  { label: 'Price: Low to High', value: 'price_asc' },
  { label: 'Price: High to Low', value: 'price_desc' },
  { label: 'Top Rated', value: 'rating' },
  { label: 'Most Reviews', value: 'reviews' },
];

export default function Home() {
  const router = useRouter();
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('featured');
  const [search, setSearch] = useState('');
  const [priceRange, setPriceRange] = useState(10000);

  useEffect(() => {
    if (router.query.cat) {
      const cat = CATEGORIES.find(c => c.toLowerCase() === router.query.cat.toLowerCase());
      if (cat) {
        setCategory(cat);
        setTimeout(() => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' }), 300);
      }
    }
  }, [router.query.cat]);

  const filtered = useMemo(() => {
    let list = [...products];
    if (category !== 'All') list = list.filter(p => p.category === category);
    if (search) list = list.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));
    list = list.filter(p => p.price <= priceRange);
    if (sort === 'price_asc') list.sort((a, b) => a.price - b.price);
    else if (sort === 'price_desc') list.sort((a, b) => b.price - a.price);
    else if (sort === 'rating') list.sort((a, b) => b.rating - a.rating);
    else if (sort === 'reviews') list.sort((a, b) => b.reviews - a.reviews);
    return list;
  }, [category, sort, search, priceRange]);

  return (
    <>
      <Head>
        <title>ShopSwift — Shop Smarter, Faster</title>
        <meta name="description" content="Best deals on Electronics, Fashion, Home & Sports" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <Navbar onSearch={setSearch} />

      <main>
        {/* HERO */}
        <section className={styles.hero}>
          <div className={styles.heroContent}>
            <div className={styles.heroTag}>⚡ New Arrivals Just Dropped</div>
            <h1 className={styles.heroTitle}>
              Shop Smarter.<br />
              <span className={styles.heroAccent}>Live Better.</span>
            </h1>
            <p className={styles.heroSub}>
              Curated products across Electronics, Fashion, Home & Sports — all at unbeatable prices.
            </p>
            <div className={styles.heroActions}>
              <button className={styles.heroCta} onClick={() => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })}>
                Explore Products →
              </button>
              <div className={styles.heroStats}>
                <div><strong>500+</strong><span>Products</span></div>
                <div><strong>50K+</strong><span>Happy Buyers</span></div>
                <div><strong>4.8★</strong><span>Avg Rating</span></div>
              </div>
            </div>
          </div>
          <div className={styles.heroVisual}>
            <div className={styles.heroImgGrid}>
              <img src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=250&h=250&fit=crop&auto=format" alt="headphones" className={styles.floatImg1} />
              <img src="https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=250&h=250&fit=crop&auto=format" alt="watch" className={styles.floatImg2} />
              <img src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=250&h=250&fit=crop&auto=format" alt="sneakers" className={styles.floatImg3} />
            </div>
          </div>
        </section>

        {/* CATEGORIES BAR */}
        <section className={styles.categoryBar}>
          <div className={styles.inner}>
            {[
              { name: 'Electronics', icon: '💻' },
              { name: 'Fashion', icon: '👗' },
              { name: 'Home', icon: '🏠' },
              { name: 'Sports', icon: '🏃' },
            ].map(cat => (
              <button
                key={cat.name}
                className={`${styles.catCard} ${category === cat.name ? styles.catActive : ''}`}
                onClick={() => { setCategory(cat.name); document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' }); }}
              >
                <span className={styles.catIcon}>{cat.icon}</span>
                <span>{cat.name}</span>
              </button>
            ))}
          </div>
        </section>

        {/* TRUST BADGES */}
        <div className={styles.trustBar}>
          <div className={styles.trustItem}>🚚 <span>Free Delivery over ₹999</span></div>
          <div className={styles.trustItem}>↩️ <span>7-Day Easy Returns</span></div>
          <div className={styles.trustItem}>🔒 <span>100% Secure Payments</span></div>
          <div className={styles.trustItem}>⚡ <span>Same Day Dispatch</span></div>
        </div>

        {/* PRODUCTS SECTION */}
        <section className={styles.productsSection} id="products">
          <div className={styles.inner}>
            <div className={styles.toolbar}>
              <div className={styles.toolbarLeft}>
                {CATEGORIES.map(cat => (
                  <button
                    key={cat}
                    className={`${styles.filterBtn} ${category === cat ? styles.filterActive : ''}`}
                    onClick={() => setCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <div className={styles.toolbarRight}>
                <div className={styles.priceFilter}>
                  <label>Max: ₹{priceRange.toLocaleString()}</label>
                  <input
                    type="range"
                    min="500"
                    max="10000"
                    step="100"
                    value={priceRange}
                    onChange={e => setPriceRange(Number(e.target.value))}
                  />
                </div>
                <select
                  className={styles.sortSelect}
                  value={sort}
                  onChange={e => setSort(e.target.value)}
                >
                  {SORT_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <p className={styles.resultsCount}>
              Showing <strong>{filtered.length}</strong> products
              {category !== 'All' && ` in ${category}`}
              {search && ` for "${search}"`}
            </p>

            {filtered.length > 0 ? (
              <div className={styles.grid}>
                {filtered.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className={styles.empty}>
                <div className={styles.emptyIcon}>🔍</div>
                <h3>No products found</h3>
                <p>Try adjusting your filters or search term.</p>
                <button onClick={() => { setCategory('All'); setSearch(''); setPriceRange(10000); }}>
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        </section>

        {/* PROMO BANNER */}
        <section className={styles.promoBanner}>
          <div className={styles.promoInner}>
            <h2>🎉 Limited Time Offer</h2>
            <p>Get extra 10% off on orders above ₹2,000. Use code: <strong>SWIFT10</strong></p>
            <button onClick={() => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })}>
              Shop Now →
            </button>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
