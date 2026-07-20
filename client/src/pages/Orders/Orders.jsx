import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../../services/api';

const Orders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const { userInfo } = useSelector((state) => state.auth);
    const navigate = useNavigate();

    // Redirect to login if not logged in
    useEffect(() => {
        if (!userInfo) {
            navigate('/login');
            return;
        }
        const loadOrders = async () => {
            try {
                const { data } = await api.get('/orders/myorders');
                setOrders(data);
            } catch (err) {
                setError('Failed to load orders');
            } finally {
                setLoading(false);
            }
        };
        loadOrders();
    }, [userInfo, navigate]);

    const getStatusColor = (status) => {
        const colors = {
            pending: '#f39c12',
            processing: '#3498db',
            shipped: '#9b59b6',
            delivered: '#27ae60',
            cancelled: '#e74c3c',
        };
        return colors[status] || '#666';
    };

    if (loading) return <p style={styles.message}>Loading orders...</p>;
    if (error) return <p style={styles.errorMsg}>{error}</p>;

    return (
        <div style={styles.container}>
            <h2 style={styles.title}>My Orders</h2>

            {orders.length === 0 ? (
                <div style={styles.empty}>
                    <p style={styles.emptyText}>You haven't placed any orders yet.</p>
                    <button onClick={() => navigate('/')} style={styles.shopBtn}>
                        Start Shopping
                    </button>
                </div>
            ) : (
                <div style={styles.ordersList}>
                    {orders.map((order) => (
                        <div key={order._id} style={styles.orderCard}>
                            {/* Order Header */}
                            <div style={styles.orderHeader}>
                                <div>
                                    <p style={styles.orderId}>Order #{order._id.slice(-8).toUpperCase()}</p>
                                    <p style={styles.orderDate}>
                                        {new Date(order.createdAt).toLocaleDateString('en-US', {
                                            year: 'numeric', month: 'long', day: 'numeric'
                                        })}
                                    </p>
                                </div>
                                <span style={{ ...styles.statusBadge, background: getStatusColor(order.status) }}>
                                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                                </span>
                            </div>

                            {/* Order Items */}
                            <div style={styles.itemsList}>
                                {order.orderItems.map((item) => (
                                    <div key={item._id} style={styles.orderItem}>
                                        <span style={styles.itemName}>{item.name}</span>
                                        <span style={styles.itemQty}>x{item.qty}</span>
                                        <span style={styles.itemPrice}>${(item.price * item.qty).toFixed(2)}</span>
                                    </div>
                                ))}
                            </div>

                            {/* Order Footer */}
                            <div style={styles.orderFooter}>
                                <div style={styles.orderMeta}>
                                    <span style={styles.metaItem}>
                                        💳 {order.paymentMethod}
                                    </span>
                                    <span style={order.isPaid ? styles.paid : styles.unpaid}>
                                        {order.isPaid ? '✅ Paid' : '⏳ Payment Pending'}
                                    </span>
                                    <span style={order.isDelivered ? styles.paid : styles.unpaid}>
                                        {order.isDelivered ? '✅ Delivered' : '📦 Not Delivered'}
                                    </span>
                                </div>
                                <div style={styles.orderTotal}>
                                    <strong>Total: ${order.totalPrice.toFixed(2)}</strong>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

const styles = {
    container: { maxWidth: '800px', margin: '0 auto' },
    title: { fontSize: '1.8rem', fontWeight: 'bold', marginBottom: '2rem', color: '#1a1a2e' },
    ordersList: { display: 'flex', flexDirection: 'column', gap: '1.5rem' },
    orderCard: {
        background: '#fff', borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)', overflow: 'hidden',
    },
    orderHeader: {
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '1rem 1.5rem', borderBottom: '1px solid #eee',
        background: '#f9f9f9',
    },
    orderId: { fontWeight: '600', color: '#1a1a2e', marginBottom: '0.2rem' },
    orderDate: { fontSize: '0.85rem', color: '#888' },
    statusBadge: {
        color: '#fff', padding: '4px 12px', borderRadius: '99px',
        fontSize: '0.8rem', fontWeight: '600',
    },
    itemsList: { padding: '1rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' },
    orderItem: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
    itemName: { flex: 1, color: '#333', fontSize: '0.95rem' },
    itemQty: { color: '#888', fontSize: '0.9rem', margin: '0 1rem' },
    itemPrice: { fontWeight: '600', color: '#1a1a2e' },
    orderFooter: {
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '1rem 1.5rem', borderTop: '1px solid #eee', background: '#f9f9f9',
    },
    orderMeta: { display: 'flex', gap: '1.5rem', flexWrap: 'wrap' },
    metaItem: { fontSize: '0.85rem', color: '#666' },
    paid: { fontSize: '0.85rem', color: '#27ae60' },
    unpaid: { fontSize: '0.85rem', color: '#e74c3c' },
    orderTotal: { fontWeight: '600', color: '#1a1a2e' },
    message: { color: '#666', textAlign: 'center', padding: '2rem' },
    errorMsg: { color: '#c0392b', textAlign: 'center', padding: '2rem' },
    empty: { textAlign: 'center', padding: '4rem 2rem' },
    emptyText: { fontSize: '1.1rem', color: '#666', marginBottom: '1.5rem' },
    shopBtn: {
        padding: '0.75rem 2rem', background: '#1a1a2e', color: '#fff',
        border: 'none', borderRadius: '8px', fontSize: '1rem', cursor: 'pointer',
    },
};

export default Orders;