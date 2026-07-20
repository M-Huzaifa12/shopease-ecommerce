import { useState, useEffect } from 'react';
import { getAdminStats } from '../../services/adminService';

const AdminOverview = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadStats = async () => {
            try {
                const data = await getAdminStats();
                setStats(data);
            } catch (err) {
                console.error('Failed to load stats', err);
            } finally {
                setLoading(false);
            }
        };
        loadStats();
    }, []);

    if (loading) return <p style={styles.message}>Loading stats...</p>;
    if (!stats) return <p style={styles.message}>Failed to load stats</p>;

    const statCards = [
        { label: 'Total Revenue', value: `$${stats.totalRevenue.toFixed(2)}`, icon: '💰', color: '#27ae60' },
        { label: 'Total Orders', value: stats.totalOrders, icon: '🧾', color: '#3498db' },
        { label: 'Total Users', value: stats.totalUsers, icon: '👥', color: '#9b59b6' },
        { label: 'Total Products', value: stats.totalProducts, icon: '📦', color: '#e67e22' },
    ];

    const statusColors = {
        pending: '#f39c12',
        processing: '#3498db',
        shipped: '#9b59b6',
        delivered: '#27ae60',
        cancelled: '#e74c3c',
    };

    return (
        <div>
            <h2 style={styles.title}>Dashboard Overview</h2>

            {/* ── Stat Cards ── */}
            <div style={styles.statsGrid}>
                {statCards.map((card) => (
                    <div key={card.label} style={styles.statCard}>
                        <div style={styles.statIcon}>{card.icon}</div>
                        <div>
                            <p style={styles.statLabel}>{card.label}</p>
                            <p style={{ ...styles.statValue, color: card.color }}>{card.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div style={styles.bottomGrid}>
                {/* ── Recent Orders ── */}
                <div style={styles.section}>
                    <h3 style={styles.sectionTitle}>Recent Orders</h3>
                    <table style={styles.table}>
                        <thead>
                            <tr>
                                <th style={styles.th}>Order ID</th>
                                <th style={styles.th}>Customer</th>
                                <th style={styles.th}>Total</th>
                                <th style={styles.th}>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {stats.recentOrders.map((order) => (
                                <tr key={order._id}>
                                    <td style={styles.td}>#{order._id.slice(-6).toUpperCase()}</td>
                                    <td style={styles.td}>{order.user?.name || 'N/A'}</td>
                                    <td style={styles.td}>${order.totalPrice.toFixed(2)}</td>
                                    <td style={styles.td}>
                                        <span style={{
                                            ...styles.badge,
                                            background: statusColors[order.status] || '#666',
                                        }}>
                                            {order.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* ── Orders by Status ── */}
                <div style={styles.section}>
                    <h3 style={styles.sectionTitle}>Orders by Status</h3>
                    {stats.ordersByStatus.map((s) => (
                        <div key={s._id} style={styles.statusRow}>
                            <span style={styles.statusLabel}>{s._id}</span>
                            <div style={styles.barWrapper}>
                                <div style={{
                                    ...styles.bar,
                                    width: `${(s.count / stats.totalOrders) * 100}%`,
                                    background: statusColors[s._id] || '#666',
                                }} />
                            </div>
                            <span style={styles.statusCount}>{s.count}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

const styles = {
    title: { fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1.5rem', color: '#1a1a2e' },
    statsGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '1rem',
        marginBottom: '2rem',
    },
    statCard: {
        background: '#fff', padding: '1.5rem', borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
        display: 'flex', alignItems: 'center', gap: '1rem',
    },
    statIcon: { fontSize: '2rem' },
    statLabel: { fontSize: '0.85rem', color: '#888', marginBottom: '0.3rem' },
    statValue: { fontSize: '1.6rem', fontWeight: 'bold' },
    bottomGrid: {
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '1.5rem',
    },
    section: {
        background: '#fff', padding: '1.5rem',
        borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
    },
    sectionTitle: { fontSize: '1rem', fontWeight: '600', marginBottom: '1rem', color: '#1a1a2e' },
    table: { width: '100%', borderCollapse: 'collapse' },
    th: {
        textAlign: 'left', padding: '0.6rem 0.75rem',
        fontSize: '0.8rem', color: '#888', textTransform: 'uppercase',
        borderBottom: '1px solid #eee',
    },
    td: { padding: '0.75rem', fontSize: '0.9rem', borderBottom: '1px solid #f5f5f5' },
    badge: {
        color: '#fff', padding: '2px 8px', borderRadius: '99px',
        fontSize: '0.75rem', fontWeight: '500',
    },
    statusRow: {
        display: 'flex', alignItems: 'center',
        gap: '0.75rem', marginBottom: '0.75rem',
    },
    statusLabel: {
        width: '90px', fontSize: '0.85rem',
        color: '#555', textTransform: 'capitalize',
    },
    barWrapper: {
        flex: 1, background: '#f0f0f0',
        borderRadius: '99px', height: '8px', overflow: 'hidden',
    },
    bar: { height: '100%', borderRadius: '99px', transition: 'width 0.3s' },
    statusCount: { fontSize: '0.85rem', fontWeight: '600', color: '#333', width: '20px' },
    message: { color: '#666', textAlign: 'center', padding: '2rem' },
};

export default AdminOverview;