import { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useCart } from '../context/CartContext';
import styles from '../styles/Checkout.module.css';

const STEPS = ['Address', 'Payment', 'Review'];

export default function Checkout() {
  const { cartItems, cartTotal, coupon, discount, placeOrder } = useCart();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [address, setAddress] = useState({ name: '', phone: '', pincode: '', address: '', city: '', state: '' });
  const [payMethod, setPayMethod] = useState('upi');
  const [upiId, setUpiId] = useState('');
  const [card, setCard] = useState({ number: '', name: '', expiry: '', cvv: '' });
  const [processing, setProcessing] = useState(false);
  const [errors, setErrors] = useState({});

  const delivery = cartTotal > 999 ? 0 : 99;
  const finalTotal = cartTotal - discount + delivery;

  const validateAddress = () => {
    const e = {};
    if (!address.name.trim()) e.name = 'Name is required';
    if (!address.phone.trim() || !/^\d{10}$/.test(address.phone)) e.phone = 'Valid 10-digit phone required';
    if (!address.pincode.trim() || !/^\d{6}$/.test(address.pincode)) e.pincode = 'Valid 6-digit pincode required';
    if (!address.address.trim()) e.address = 'Address is required';
    if (!address.city.trim()) e.city = 'City is required';
    if (!address.state.trim()) e.state = 'State is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validatePayment = () => {
    const e = {};
    if (payMethod === 'upi' && !upiId.trim()) e.upi = 'UPI ID required (e.g. name@upi)';
    if (payMethod === 'card') {
      if (!card.number || card.number.replace(/\s/g,'').length < 16) e.cardNum = 'Valid 16-digit card number required';
      if (!card.name.trim()) e.cardName = 'Cardholder name required';
      if (!card.expiry || !/^\d{2}\/\d{2}$/.test(card.expiry)) e.expiry = 'Format: MM/YY';
      if (!card.cvv || !/^\d{3,4}$/.test(card.cvv)) e.cvv = '3-4 digit CVV required';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handlePlaceOrder = async () => {
    setProcessing(true);
    await new Promise(r => setTimeout(r, 2000));
    const order = placeOrder({ total: finalTotal, address, paymentMethod: payMethod });
    setProcessing(false);
    router.push(`/orders?new=${order.id}`);
  };

  if (cartItems.length === 0) return (
    <>
      <Navbar />
      <div style={{ textAlign: 'center', padding: '100px 20px' }}>
        <div style={{ fontSize: 64, marginBottom: 16 }}>🛒</div>
        <h2>Your cart is empty</h2>
        <Link href="/" style={{ color: '#6C3EF4', marginTop: 16, display: 'inline-block' }}>Go Shopping →</Link>
      </div>
      <Footer />
    </>
  );

  return (
    <>
      <Head><title>Checkout — ShopSwift</title></Head>
      <Navbar />
      <main className={styles.main}>
        <div className={styles.inner}>
          <h1 className={styles.title}>Checkout</h1>

          {/* Stepper */}
          <div className={styles.stepper}>
            {STEPS.map((s, i) => (
              <div key={s} className={`${styles.step} ${i === step ? styles.active : ''} ${i < step ? styles.done : ''}`}>
                <div className={styles.stepDot}>{i < step ? '✓' : i + 1}</div>
                <span>{s}</span>
                {i < STEPS.length - 1 && <div className={styles.stepLine}></div>}
              </div>
            ))}
          </div>

          <div className={styles.layout}>
            <div className={styles.formSection}>
              {/* STEP 0: ADDRESS */}
              {step === 0 && (
                <div className={styles.formCard}>
                  <h2>📍 Delivery Address</h2>
                  <div className={styles.formGrid}>
                    {[['name','Full Name','text'],['phone','Phone Number','tel'],['pincode','Pincode','text'],['address','Street Address','text'],['city','City','text'],['state','State','text']].map(([key, label, type]) => (
                      <div key={key} className={key === 'address' ? styles.fullWidth : ''}>
                        <label className={styles.label}>{label}</label>
                        <input
                          className={`${styles.input} ${errors[key] ? styles.inputError : ''}`}
                          type={type}
                          value={address[key]}
                          onChange={e => setAddress(prev => ({ ...prev, [key]: e.target.value }))}
                          placeholder={label}
                        />
                        {errors[key] && <span className={styles.errorText}>{errors[key]}</span>}
                      </div>
                    ))}
                  </div>
                  <button className={styles.nextBtn} onClick={() => { if (validateAddress()) setStep(1); }}>
                    Continue to Payment →
                  </button>
                </div>
              )}

              {/* STEP 1: PAYMENT */}
              {step === 1 && (
                <div className={styles.formCard}>
                  <h2>💳 Payment Method</h2>
                  <div className={styles.payMethods}>
                    {[
                      { id: 'upi', icon: '📱', label: 'UPI', sub: 'Google Pay, PhonePe, Paytm' },
                      { id: 'card', icon: '💳', label: 'Credit / Debit Card', sub: 'Visa, Mastercard, RuPay' },
                      { id: 'netbanking', icon: '🏦', label: 'Net Banking', sub: 'All major banks' },
                      { id: 'cod', icon: '💰', label: 'Cash on Delivery', sub: 'Pay when you receive' },
                    ].map(m => (
                      <label key={m.id} className={`${styles.payOption} ${payMethod === m.id ? styles.paySelected : ''}`}>
                        <input type="radio" name="pay" value={m.id} checked={payMethod === m.id} onChange={() => setPayMethod(m.id)} />
                        <span className={styles.payIcon}>{m.icon}</span>
                        <div>
                          <div className={styles.payLabel}>{m.label}</div>
                          <div className={styles.paySub}>{m.sub}</div>
                        </div>
                      </label>
                    ))}
                  </div>

                  {payMethod === 'upi' && (
                    <div className={styles.payDetails}>
                      <label className={styles.label}>UPI ID</label>
                      <input className={`${styles.input} ${errors.upi ? styles.inputError : ''}`} type="text" placeholder="yourname@upi" value={upiId} onChange={e => setUpiId(e.target.value)} />
                      {errors.upi && <span className={styles.errorText}>{errors.upi}</span>}
                    </div>
                  )}

                  {payMethod === 'card' && (
                    <div className={styles.payDetails}>
                      <div className={styles.formGrid}>
                        <div className={styles.fullWidth}>
                          <label className={styles.label}>Card Number</label>
                          <input className={`${styles.input} ${errors.cardNum ? styles.inputError : ''}`} type="text" placeholder="1234 5678 9012 3456" maxLength={19}
                            value={card.number}
                            onChange={e => {
                              const v = e.target.value.replace(/\D/g,'').slice(0,16);
                              setCard(prev => ({ ...prev, number: v.replace(/(.{4})/g, '$1 ').trim() }));
                            }}
                          />
                          {errors.cardNum && <span className={styles.errorText}>{errors.cardNum}</span>}
                        </div>
                        <div className={styles.fullWidth}>
                          <label className={styles.label}>Cardholder Name</label>
                          <input className={`${styles.input} ${errors.cardName ? styles.inputError : ''}`} type="text" placeholder="Name on card" value={card.name} onChange={e => setCard(prev => ({ ...prev, name: e.target.value }))} />
                          {errors.cardName && <span className={styles.errorText}>{errors.cardName}</span>}
                        </div>
                        <div>
                          <label className={styles.label}>Expiry (MM/YY)</label>
                          <input className={`${styles.input} ${errors.expiry ? styles.inputError : ''}`} type="text" placeholder="MM/YY" maxLength={5}
                            value={card.expiry}
                            onChange={e => {
                              let v = e.target.value.replace(/\D/g,'');
                              if (v.length > 2) v = v.slice(0,2) + '/' + v.slice(2,4);
                              setCard(prev => ({ ...prev, expiry: v }));
                            }}
                          />
                          {errors.expiry && <span className={styles.errorText}>{errors.expiry}</span>}
                        </div>
                        <div>
                          <label className={styles.label}>CVV</label>
                          <input className={`${styles.input} ${errors.cvv ? styles.inputError : ''}`} type="password" placeholder="•••" maxLength={4} value={card.cvv} onChange={e => setCard(prev => ({ ...prev, cvv: e.target.value.replace(/\D/g,'') }))} />
                          {errors.cvv && <span className={styles.errorText}>{errors.cvv}</span>}
                        </div>
                      </div>
                    </div>
                  )}

                  {payMethod === 'netbanking' && (
                    <div className={styles.payDetails}>
                      <label className={styles.label}>Select Bank</label>
                      <select className={styles.input}>
                        <option>State Bank of India</option>
                        <option>HDFC Bank</option>
                        <option>ICICI Bank</option>
                        <option>Axis Bank</option>
                        <option>Kotak Mahindra Bank</option>
                        <option>Other</option>
                      </select>
                    </div>
                  )}

                  {payMethod === 'cod' && (
                    <div className={styles.codNote}>
                      <span>💡</span>
                      <span>Pay ₹{finalTotal.toLocaleString()} in cash when your order arrives. A confirmation SMS will be sent to your phone.</span>
                    </div>
                  )}

                  <div className={styles.stepBtns}>
                    <button className={styles.backBtn} onClick={() => setStep(0)}>← Back</button>
                    <button className={styles.nextBtn} onClick={() => { if (validatePayment()) setStep(2); }}>Review Order →</button>
                  </div>
                </div>
              )}

              {/* STEP 2: REVIEW */}
              {step === 2 && (
                <div className={styles.formCard}>
                  <h2>📋 Review Your Order</h2>
                  <div className={styles.reviewSection}>
                    <h4>Delivery To</h4>
                    <p>{address.name} • {address.phone}</p>
                    <p>{address.address}, {address.city}, {address.state} — {address.pincode}</p>
                  </div>
                  <div className={styles.reviewSection}>
                    <h4>Payment</h4>
                    <p>{payMethod === 'upi' ? `UPI: ${upiId}` : payMethod === 'card' ? `Card ending ****${card.number.slice(-4)}` : payMethod === 'netbanking' ? 'Net Banking' : 'Cash on Delivery'}</p>
                  </div>
                  <div className={styles.reviewItems}>
                    {cartItems.map(item => (
                      <div key={item.id} className={styles.reviewItem}>
                        <img src={item.image} alt={item.name} onError={e => e.target.src='https://via.placeholder.com/48'} />
                        <div className={styles.reviewItemInfo}>
                          <span>{item.name}</span>
                          <span>Qty: {item.qty}</span>
                        </div>
                        <span className={styles.reviewItemPrice}>₹{(item.price * item.qty).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                  <div className={styles.stepBtns}>
                    <button className={styles.backBtn} onClick={() => setStep(1)}>← Back</button>
                    <button className={`${styles.placeBtn} ${processing ? styles.processing : ''}`} onClick={handlePlaceOrder} disabled={processing}>
                      {processing ? <><span className={styles.spinner}></span> Processing...</> : `Place Order • ₹${finalTotal.toLocaleString()}`}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Summary sidebar */}
            <div className={styles.summary}>
              <h3>Order Summary</h3>
              {cartItems.map(item => (
                <div key={item.id} className={styles.summaryItem}>
                  <img src={item.image} alt={item.name} onError={e => e.target.src='https://via.placeholder.com/40'} />
                  <span className={styles.summaryItemName}>{item.name} ×{item.qty}</span>
                  <span>₹{(item.price * item.qty).toLocaleString()}</span>
                </div>
              ))}
              <div className={styles.summaryDivider}></div>
              <div className={styles.summaryRow}><span>Subtotal</span><span>₹{cartTotal.toLocaleString()}</span></div>
              {discount > 0 && <div className={styles.summaryRow}><span>Coupon ({coupon?.code})</span><span className={styles.green}>-₹{discount}</span></div>}
              <div className={styles.summaryRow}><span>Delivery</span><span>{delivery === 0 ? <span className={styles.green}>FREE</span> : `₹${delivery}`}</span></div>
              <div className={`${styles.summaryRow} ${styles.totalRow}`}><span>Total</span><span>₹{finalTotal.toLocaleString()}</span></div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
