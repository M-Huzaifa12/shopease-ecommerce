import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import { clearCart } from '../../store/slices/cartSlice';
import api from '../../services/api';
import StripePayment from '../../components/common/StripePayment';

// Load Stripe outside component to avoid recreating on every render
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

const Checkout = () => {
    const { cartItems, totalPrice } = useSelector((state) => state.cart);
    const { userInfo } = useSelector((state) => state.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    if (!userInfo) { navigate('/login'); return null; }
    if (cartItems.length === 0) { navigate('/'); return null; }

    const [step, setStep] = useState(1);
    const [street, setStreet] = useState('');
    const [city, setCity] = useState('');
    const [country, setCountry] = useState('Pakistan');
    const [postalCode, setPostalCode] = useState('');
    const [paymentMethod, setPaymentMethod] = useState('COD');
    const [clientSecret, setClientSecret] = useState('');
    const [paymentIntentId, setPaymentIntentId] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const shippingPrice = totalPrice > 500 ? 0 : 10;
    const finalTotal = totalPrice + shippingPrice;

    // When user proceeds to review step with Stripe selected
    const handleProceedToReview = async () => {
        setError('');
        if (paymentMethod === 'Stripe') {
            setLoading(true);
            try {
                const { data } = await api.post('/payment/create-payment-intent', {
                    amount: finalTotal,
                });
                setClientSecret(data.clientSecret);
                setPaymentIntentId(data.paymentIntentId);
            } catch (err) {
                setError('Failed to initialize payment. Please try again.');
                setLoading(false);
                return;
            }
            setLoading(false);
        }
        setStep(3);
    };

    // Called after successful Stripe payment
    const handleStripeSuccess = async (stripePaymentIntentId) => {
        setLoading(true);
        try {
            // Verify payment on backend
            await api.post('/payment/verify', { paymentIntentId: stripePaymentIntentId });

            // Create the order
            const orderData = {
                orderItems: cartItems.map((item) => ({
                    name: item.name,
                    qty: item.qty,
                    price: item.price,
                    image: item.images?.[0]?.url || '',
                    product: item._id,
                })),
                shippingAddress: { street, city, country, postalCode },
                paymentMethod: 'Stripe',
                itemsPrice: totalPrice,
                shippingPrice,
                totalPrice: finalTotal,
            };

            const { data: order } = await api.post('/orders', orderData);

            // Mark order as paid
            await api.put(`/orders/${order._id}/pay`, {
                id: stripePaymentIntentId,
                status: 'succeeded',
                update_time: new Date().toISOString(),
            });

            dispatch(clearCart());
            navigate('/orders');
        } catch (err) {
            setError('Payment verified but order creation failed. Contact support.');
        } finally {
            setLoading(false);
        }
    };

    // Called for COD/JazzCash/EasyPaisa orders
    const handlePlaceOrder = async () => {
        setLoading(true);
        setError('');
        try {
            const orderData = {
                orderItems: cartItems.map((item) => ({
                    name: item.name,
                    qty: item.qty,
                    price: item.price,
                    image: item.images?.[0]?.url || '',
                    product: item._id,
                })),
                shippingAddress: { street, city, country, postalCode },
                paymentMethod,
                itemsPrice: totalPrice,
                shippingPrice,
                totalPrice: finalTotal,
            };
            await api.post('/orders', orderData);
            dispatch(clearCart());
            navigate('/orders');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to place order');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.container}>
            <h2 style={styles.title}>Checkout</h2>

            {/* ── Step Indicator ── */}
            <div style={styles.steps}>
                {['Shipping', 'Payment', 'Review'].map((s, i) => (
                    <div key={s} style={styles.stepItem}>
                        <div style={{
                            ...styles.stepCircle,
                            background: step > i + 1 ? '#27ae60' : step === i + 1 ? '#e94560' : '#ddd',
                            color: step >= i + 1 ? '#fff' : '#999',
                        }}>
                            {step > i + 1 ? '✓' : i + 1}
                        </div>
                        <span style={{ ...styles.stepLabel, color: step === i + 1 ? '#e94560' : '#999' }}>
                            {s}
                        </span>
                    </div>
                ))}
            </div>

            <div style={styles.layout}>
                <div style={styles.formSection}>

                    {/* Step 1 — Shipping */}
                    {step === 1 && (
                        <div style={styles.card}>
                            <h3 style={styles.cardTitle}>Shipping Address</h3>
                            {error && <div style={styles.error}>{error}</div>}
                            <div style={styles.field}>
                                <label style={styles.label}>Street Address</label>
                                <input value={street} onChange={(e) => setStreet(e.target.value)}
                                    placeholder="123 Main Street" style={styles.input} />
                            </div>
                            <div style={styles.field}>
                                <label style={styles.label}>City</label>
                                <input value={city} onChange={(e) => setCity(e.target.value)}
                                    placeholder="Karachi" style={styles.input} />
                            </div>
                            <div style={styles.row}>
                                <div style={{ ...styles.field, flex: 1 }}>
                                    <label style={styles.label}>Country</label>
                                    <input value={country} onChange={(e) => setCountry(e.target.value)}
                                        style={styles.input} />
                                </div>
                                <div style={{ ...styles.field, flex: 1 }}>
                                    <label style={styles.label}>Postal Code</label>
                                    <input value={postalCode} onChange={(e) => setPostalCode(e.target.value)}
                                        placeholder="75000" style={styles.input} />
                                </div>
                            </div>
                            <button style={styles.nextBtn} onClick={() => {
                                if (!street || !city || !country) {
                                    setError('Please fill in all shipping fields');
                                    return;
                                }
                                setError('');
                                setStep(2);
                            }}>
                                Continue to Payment →
                            </button>
                        </div>
                    )}

                    {/* Step 2 — Payment */}
                    {step === 2 && (
                        <div style={styles.card}>
                            <h3 style={styles.cardTitle}>Payment Method</h3>
                            {['COD', 'Stripe', 'JazzCash', 'EasyPaisa'].map((method) => (
                                <label key={method} style={styles.radioLabel}>
                                    <input type="radio" value={method}
                                        checked={paymentMethod === method}
                                        onChange={(e) => setPaymentMethod(e.target.value)}
                                        style={{ marginRight: '0.75rem' }} />
                                    {method === 'COD' ? '💵 Cash on Delivery' :
                                        method === 'Stripe' ? '💳 Stripe (Credit/Debit Card)' :
                                            method === 'JazzCash' ? '📱 JazzCash' : '📱 EasyPaisa'}
                                </label>
                            ))}
                            <div style={styles.btnRow}>
                                <button style={styles.backBtn} onClick={() => setStep(1)}>← Back</button>
                                <button
                                    style={loading ? { ...styles.nextBtn, opacity: 0.7 } : styles.nextBtn}
                                    onClick={handleProceedToReview}
                                    disabled={loading}
                                >
                                    {loading ? 'Preparing...' : 'Review Order →'}
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Step 3 — Review */}
                    {step === 3 && (
                        <div style={styles.card}>
                            <h3 style={styles.cardTitle}>Review Your Order</h3>
                            {error && <div style={styles.error}>{error}</div>}

                            <div style={styles.reviewSection}>
                                <h4 style={styles.reviewLabel}>Shipping To</h4>
                                <p style={styles.reviewText}>{street}, {city}, {country} {postalCode}</p>
                            </div>

                            <div style={styles.reviewSection}>
                                <h4 style={styles.reviewLabel}>Payment Method</h4>
                                <p style={styles.reviewText}>{paymentMethod}</p>
                            </div>

                            <div style={styles.reviewSection}>
                                <h4 style={styles.reviewLabel}>Items</h4>
                                {cartItems.map((item) => (
                                    <div key={item._id} style={styles.reviewItem}>
                                        <span>{item.name} x{item.qty}</span>
                                        <span>${(item.price * item.qty).toFixed(2)}</span>
                                    </div>
                                ))}
                            </div>

                            {/* Stripe Payment Form */}
                            {paymentMethod === 'Stripe' && clientSecret && (
                                <div style={styles.reviewSection}>
                                    <h4 style={styles.reviewLabel}>Card Details</h4>
                                    <Elements stripe={stripePromise} options={{ clientSecret }}>
                                        <StripePayment
                                            clientSecret={clientSecret}
                                            onSuccess={handleStripeSuccess}
                                            onError={(msg) => setError(msg)}
                                        />
                                    </Elements>
                                </div>
                            )}

                            {/* COD / JazzCash / EasyPaisa */}
                            {paymentMethod !== 'Stripe' && (
                                <div style={styles.btnRow}>
                                    <button style={styles.backBtn} onClick={() => setStep(2)}>← Back</button>
                                    <button
                                        style={loading ? { ...styles.placeBtn, opacity: 0.7 } : styles.placeBtn}
                                        onClick={handlePlaceOrder}
                                        disabled={loading}
                                    >
                                        {loading ? 'Placing Order...' : '✅ Place Order'}
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Order Summary */}
                <div style={styles.summary}>
                    <h3 style={styles.summaryTitle}>Order Summary</h3>
                    {cartItems.map((item) => (
                        <div key={item._id} style={styles.summaryItem}>
                            <span>{item.name} x{item.qty}</span>
                            <span>${(item.price * item.qty).toFixed(2)}</span>
                        </div>
                    ))}
                    <div style={styles.divider} />
                    <div style={styles.summaryRow}>
                        <span>Subtotal</span>
                        <span>${totalPrice.toFixed(2)}</span>
                    </div>
                    <div style={styles.summaryRow}>
                        <span>Shipping</span>
                        <span style={{ color: shippingPrice === 0 ? '#27ae60' : '#333' }}>
                            {shippingPrice === 0 ? 'Free' : `$${shippingPrice}`}
                        </span>
                    </div>
                    <div style={styles.divider} />
                    <div style={{ ...styles.summaryRow, fontWeight: 'bold', fontSize: '1.1rem' }}>
                        <span>Total</span>
                        <span>${finalTotal.toFixed(2)}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

const styles = {
    container: { maxWidth: '1000px', margin: '0 auto' },
    title: { fontSize: '1.8rem', fontWeight: 'bold', marginBottom: '2rem', color: '#1a1a2e' },
    steps: { display: 'flex', justifyContent: 'center', gap: '3rem', marginBottom: '2.5rem' },
    stepItem: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem' },
    stepCircle: {
        width: '36px', height: '36px', borderRadius: '50%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontWeight: 'bold', fontSize: '0.95rem',
    },
    stepLabel: { fontSize: '0.85rem', fontWeight: '500' },
    layout: { display: 'grid', gridTemplateColumns: '1fr 300px', gap: '2rem', alignItems: 'start' },
    formSection: {},
    card: {
        background: '#fff', padding: '2rem', borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
    },
    cardTitle: { fontSize: '1.2rem', fontWeight: '600', marginBottom: '1.5rem', color: '#1a1a2e' },
    field: { marginBottom: '1.2rem' },
    label: { display: 'block', marginBottom: '0.4rem', fontSize: '0.9rem', fontWeight: '500', color: '#444' },
    input: {
        width: '100%', padding: '0.75rem 1rem', border: '1px solid #ddd',
        borderRadius: '8px', fontSize: '0.95rem', boxSizing: 'border-box',
    },
    row: { display: 'flex', gap: '1rem' },
    radioLabel: {
        display: 'flex', alignItems: 'center', padding: '1rem',
        border: '1px solid #eee', borderRadius: '8px', marginBottom: '0.75rem',
        cursor: 'pointer', fontSize: '0.95rem',
    },
    btnRow: { display: 'flex', gap: '1rem', marginTop: '1.5rem' },
    nextBtn: {
        flex: 1, padding: '0.85rem', background: '#e94560', color: '#fff',
        border: 'none', borderRadius: '8px', fontSize: '1rem', fontWeight: '600', cursor: 'pointer',
    },
    backBtn: {
        padding: '0.85rem 1.5rem', background: 'transparent', border: '1px solid #ddd',
        borderRadius: '8px', fontSize: '1rem', cursor: 'pointer', color: '#666',
    },
    placeBtn: {
        flex: 1, padding: '0.85rem', background: '#27ae60', color: '#fff',
        border: 'none', borderRadius: '8px', fontSize: '1rem', fontWeight: '600', cursor: 'pointer',
    },
    reviewSection: { marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: '1px solid #eee' },
    reviewLabel: { fontSize: '0.85rem', color: '#888', textTransform: 'uppercase', marginBottom: '0.5rem' },
    reviewText: { color: '#333', fontSize: '0.95rem' },
    reviewItem: { display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', fontSize: '0.95rem' },
    error: { background: '#ffe0e0', color: '#c0392b', padding: '0.75rem', borderRadius: '6px', marginBottom: '1rem' },
    summary: {
        background: '#fff', padding: '1.5rem', borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)', position: 'sticky', top: '80px',
    },
    summaryTitle: { fontSize: '1.1rem', fontWeight: 'bold', marginBottom: '1rem', color: '#1a1a2e' },
    summaryItem: { display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem', color: '#555' },
    summaryRow: { display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', fontSize: '0.95rem' },
    divider: { borderTop: '1px solid #eee', margin: '1rem 0' },
};


export default Checkout;