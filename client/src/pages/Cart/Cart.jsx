import { useSelector, useDispatch } from 'react-redux';
import { removeFromCart, updateQty, clearCart } from '../../store/slices/cartSlice';
import { useNavigate } from 'react-router-dom';

const Cart = () => {
    const { cartItems, totalItems, totalPrice } = useSelector((state) => state.cart);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    if (cartItems.length === 0) {
        return (
            <div style={styles.empty}>
                <p style={styles.emptyText}>🛒 Your cart is empty</p>
                <button onClick={() => navigate('/')} style={styles.shopBtn}>
                    Continue Shopping
                </button>
            </div>
        );
    }

    return (
        <div style={styles.container}>
            <h2 style={styles.title}>Shopping Cart ({totalItems} items)</h2>

            <div style={styles.layout}>
                {/* ── Cart Items ── */}
                <div style={styles.itemsSection}>
                    {cartItems.map((item) => (
                        <div key={item._id} style={styles.cartItem}>
                            {/* Image */}
                            <div style={styles.imgBox}>
                                {item.images?.length > 0 ? (
                                    <img src={item.images[0].url} alt={item.name} style={styles.img} />
                                ) : (
                                    <div style={styles.noImg}>📦</div>
                                )}
                            </div>

                            {/* Details */}
                            <div style={styles.details}>
                                <h3 style={styles.itemName}>{item.name}</h3>
                                <p style={styles.itemPrice}>${item.price}</p>

                                {/* Quantity Controls */}
                                <div style={styles.qtyRow}>
                                    <button
                                        style={styles.qtyBtn}
                                        onClick={() =>
                                            item.qty === 1
                                                ? dispatch(removeFromCart(item._id))
                                                : dispatch(updateQty({ id: item._id, qty: item.qty - 1 }))
                                        }
                                    >
                                        −
                                    </button>
                                    <span style={styles.qty}>{item.qty}</span>
                                    <button
                                        style={styles.qtyBtn}
                                        onClick={() =>
                                            dispatch(updateQty({ id: item._id, qty: item.qty + 1 }))
                                        }
                                        disabled={item.qty >= item.stock}
                                    >
                                        +
                                    </button>
                                </div>
                            </div>

                            {/* Subtotal + Remove */}
                            <div style={styles.itemRight}>
                                <p style={styles.subtotal}>${(item.price * item.qty).toFixed(2)}</p>
                                <button
                                    style={styles.removeBtn}
                                    onClick={() => dispatch(removeFromCart(item._id))}
                                >
                                    Remove
                                </button>
                            </div>
                        </div>
                    ))}

                    {/* Clear Cart */}
                    <button
                        style={styles.clearBtn}
                        onClick={() => dispatch(clearCart())}
                    >
                        Clear Cart
                    </button>
                </div>

                {/* ── Order Summary ── */}
                <div style={styles.summary}>
                    <h3 style={styles.summaryTitle}>Order Summary</h3>

                    <div style={styles.summaryRow}>
                        <span>Items ({totalItems})</span>
                        <span>${totalPrice.toFixed(2)}</span>
                    </div>

                    <div style={styles.summaryRow}>
                        <span>Shipping</span>
                        <span style={{ color: '#27ae60' }}>Free</span>
                    </div>

                    <div style={styles.divider} />

                    <div style={{ ...styles.summaryRow, fontWeight: 'bold', fontSize: '1.1rem' }}>
                        <span>Total</span>
                        <span>${totalPrice.toFixed(2)}</span>
                    </div>

                    <button
                        style={styles.checkoutBtn}
                        onClick={() => navigate('/checkout')}
                    >
                        Proceed to Checkout
                    </button>

                    <button
                        style={styles.continueBtn}
                        onClick={() => navigate('/')}
                    >
                        Continue Shopping
                    </button>
                </div>
            </div>
        </div>
    );
};

const styles = {
    container: {
        maxWidth: '1100px',
        margin: '0 auto',
    },
    title: {
        fontSize: '1.8rem',
        fontWeight: 'bold',
        marginBottom: '2rem',
        color: '#1a1a2e',
    },
    layout: {
        display: 'grid',
        gridTemplateColumns: '1fr 320px',
        gap: '2rem',
        alignItems: 'start',
    },
    itemsSection: {
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
    },
    cartItem: {
        display: 'flex',
        gap: '1rem',
        background: '#fff',
        padding: '1rem',
        borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
        alignItems: 'center',
    },
    imgBox: {
        width: '90px',
        height: '90px',
        background: '#f0f0f0',
        borderRadius: '8px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
    },
    img: {
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        borderRadius: '8px',
    },
    noImg: {
        fontSize: '2rem',
    },
    details: {
        flex: 1,
    },
    itemName: {
        fontSize: '1rem',
        fontWeight: '600',
        marginBottom: '0.3rem',
        color: '#1a1a2e',
    },
    itemPrice: {
        color: '#666',
        fontSize: '0.9rem',
        marginBottom: '0.75rem',
    },
    qtyRow: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
    },
    qtyBtn: {
        width: '32px',
        height: '32px',
        border: '1px solid #ddd',
        background: '#f5f5f5',
        borderRadius: '6px',
        cursor: 'pointer',
        fontSize: '1.1rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    },
    qty: {
        fontSize: '1rem',
        fontWeight: '600',
        minWidth: '20px',
        textAlign: 'center',
    },
    itemRight: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: '0.5rem',
    },
    subtotal: {
        fontSize: '1.1rem',
        fontWeight: 'bold',
        color: '#1a1a2e',
    },
    removeBtn: {
        background: 'none',
        border: 'none',
        color: '#e94560',
        cursor: 'pointer',
        fontSize: '0.85rem',
        textDecoration: 'underline',
    },
    clearBtn: {
        alignSelf: 'flex-start',
        background: 'none',
        border: '1px solid #ddd',
        padding: '0.5rem 1rem',
        borderRadius: '6px',
        cursor: 'pointer',
        color: '#666',
        fontSize: '0.85rem',
    },
    summary: {
        background: '#fff',
        padding: '1.5rem',
        borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
        position: 'sticky',
        top: '80px',
    },
    summaryTitle: {
        fontSize: '1.2rem',
        fontWeight: 'bold',
        marginBottom: '1.2rem',
        color: '#1a1a2e',
    },
    summaryRow: {
        display: 'flex',
        justifyContent: 'space-between',
        marginBottom: '0.75rem',
        fontSize: '0.95rem',
        color: '#444',
    },
    divider: {
        borderTop: '1px solid #eee',
        margin: '1rem 0',
    },
    checkoutBtn: {
        width: '100%',
        padding: '0.85rem',
        background: '#e94560',
        color: '#fff',
        border: 'none',
        borderRadius: '8px',
        fontSize: '1rem',
        fontWeight: '600',
        cursor: 'pointer',
        marginTop: '1rem',
        marginBottom: '0.75rem',
    },
    continueBtn: {
        width: '100%',
        padding: '0.75rem',
        background: 'transparent',
        border: '1px solid #ddd',
        borderRadius: '8px',
        fontSize: '0.95rem',
        cursor: 'pointer',
        color: '#444',
    },
    empty: {
        textAlign: 'center',
        padding: '4rem 2rem',
    },
    emptyText: {
        fontSize: '1.3rem',
        color: '#666',
        marginBottom: '1.5rem',
    },
    shopBtn: {
        padding: '0.75rem 2rem',
        background: '#1a1a2e',
        color: '#fff',
        border: 'none',
        borderRadius: '8px',
        fontSize: '1rem',
        cursor: 'pointer',
    },
};

export default Cart;