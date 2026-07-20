import { useState, useEffect } from 'react';
import { getAllOrders, updateOrderStatus, deliverOrder } from '../../services/adminService';

const AdminOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        loadOrders();
    }, []);

    const loadOrders = async () => {
        try {
            const data = await getAllOrders();
            setOrders(data);
        } catch (err) {
            setError('Failed to load orders');
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (orderId, status) => {
        try {
            await updateOrderStatus(orderId, status);
            setSuccess('Order status updated!');
            loadOrders();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError('Failed to update status');
        }
    };

    const handleDeliver = async (orderId) => {
        try {
            await deliverOrder(orderId);
            setSuccess('Order marked as delivered!');
            loadOrders();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError('Failed to mark as delivered');
        }
    };

    const statusColors = {
        pending: '#f39c12',
        processing: '#3498db',
        shipped: '#9b59b6',
        delivered: '#27ae60',
        cancelled: '#e74c3c',
    };

    if (loading) return <p style={styles.message}>Loading orders...</p>;

    return (
        <div>
            <h2 style={styles.title}>Orders Management</h2>

            {error && <div style={styles.error}>{error}</div>}
            {success && <div style={styles.success}>{success}</div>}

            <div style={styles.tableWrapper}>
                <table style={styles.table}>
                    <thead>
                        <tr>
                            <th style={styles.th}>Order ID</th>
                            <th style={styles.th}>Customer</th>
                            <th style={styles.th}>Items</th>
                            <th style={styles.th}>Total</th>
                            <th style={styles.th}>Payment</th>
                            <th style={styles.th}>Status</th>
                            <th style={styles.th}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map((order) => (
                            <tr key={order._id}>
                                <td style={styles.td}>
                                    <div style={styles.orderId}>#{order._id.slice(-6).toUpperCase()}</div>
                                    <div style={styles.orderDate}>
                                        {new Date(order.createdAt).toLocaleDateString()}
                                    </div>
                                </td>
                                <td style={styles.td}>
                                    <div>{order.user?.name || 'N/A'}</div>
                                    <div style={styles.email}>{order.user?.email}</div>
                                </td>
                                <td style={styles.td}>
                                    {order.orderItems.map((item) => (
                                        <div key={item._id} style={styles.itemRow}>
                                            {item.name} x{item.qty}
                                        </div>
                                    ))}
                                </td>
                                <td style={styles.td}>${order.totalPrice.toFixed(2)}</td>
                                <td style={styles.td}>
                                    <div>{order.paymentMethod}</div>
                                    <div style={{ color: order.isPaid ? '#27ae60' : '#e74c3c', fontSize: '0.8rem' }}>
                                        {order.isPaid ? '✅ Paid' : '⏳ Unpaid'}
                                    </div>
                                </td>
                                <td style={styles.td}>
                                    <span style={{
                                        ...styles.badge,
                                        background: statusColors[order.status] || '#666',
                                    }}>
                                        {order.status}
                                    </span>
                                </td>
                                <td style={styles.td}>
                                    <div style={styles.actionCol}>
                                        <select
                                            value={order.status}
                                            onChange={(e) => handleStatusChange(order._id, e.target.value)}
                                            style={styles.select}
                                        >
                                            <option value="pending">Pending</option>
                                            <option value="processing">Processing</option>
                                            <option value="shipped">Shipped</option>
                                            <option value="delivered">Delivered</option>
                                            <option value="cancelled">Cancelled</option>
                                        </select>
                                        {!order.isDelivered && (
                                            <button
                                                style={styles.deliverBtn}
                                                onClick={() => handleDeliver(order._id)}
                                            >
                                                Mark Delivered
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const styles = {
    title: { fontSize: '1.5rem', fontWeight: 'bold', color: '#1a1a2e', marginBottom: '1.5rem' },
    error: { background: '#ffe0e0', color: '#c0392b', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem' },
    success: { background: '#e8f5e9', color: '#27ae60', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem' },
    tableWrapper: { background: '#fff', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', overflow: 'auto' },
    table: { width: '100%', borderCollapse: 'collapse', minWidth: '800px' },
    th: { padding: '0.75rem 1rem', textAlign: 'left', fontSize: '0.8rem', color: '#888', textTransform: 'uppercase', borderBottom: '1px solid #eee', background: '#f9f9f9' },
    td: { padding: '0.85rem 1rem', fontSize: '0.9rem', borderBottom: '1px solid #f5f5f5', verticalAlign: 'top' },
    orderId: { fontWeight: '600', color: '#1a1a2e' },
    orderDate: { fontSize: '0.8rem', color: '#888' },
    email: { fontSize: '0.8rem', color: '#888' },
    itemRow: { fontSize: '0.85rem', color: '#555', marginBottom: '0.2rem' },
    badge: { color: '#fff', padding: '3px 10px', borderRadius: '99px', fontSize: '0.78rem', fontWeight: '500' },
    actionCol: { display: 'flex', flexDirection: 'column', gap: '0.5rem' },
    select: { padding: '0.4rem', border: '1px solid #ddd', borderRadius: '6px', fontSize: '0.85rem', cursor: 'pointer' },
    deliverBtn: { padding: '0.35rem 0.6rem', background: '#27ae60', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' },
    message: { color: '#666', textAlign: 'center', padding: '2rem' },
};

export default AdminOrders;