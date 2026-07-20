import { useSelector } from 'react-redux';
import { useNavigate, Link, Outlet } from 'react-router-dom';
import { useEffect } from 'react';

const AdminDashboard = () => {
    const { userInfo } = useSelector((state) => state.auth);
    const navigate = useNavigate();

    useEffect(() => {
        if (!userInfo || userInfo.role !== 'admin') {
            navigate('/');
        }
    }, [userInfo, navigate]);

    return (
        <div style={styles.container}>
            {/* ── Sidebar ── */}
            <div style={styles.sidebar}>
                <h2 style={styles.sidebarTitle}>⚙️ Admin</h2>
                <nav style={styles.nav}>
                    <Link to="/admin" style={styles.navLink}>📊 Overview</Link>
                    <Link to="/admin/products" style={styles.navLink}>📦 Products</Link>
                    <Link to="/admin/orders" style={styles.navLink}>🧾 Orders</Link>
                    <Link to="/admin/users" style={styles.navLink}>👥 Users</Link>
                    <Link to="/admin/categories" style={styles.navLink}>🗂️ Categories</Link>
                </nav>
                <Link to="/" style={styles.backLink}>← Back to Store</Link>
            </div>

            {/* ── Main Content ── */}
            <div style={styles.main}>
                <Outlet />
            </div>
        </div>
    );
};

const styles = {
    container: {
        display: 'grid',
        gridTemplateColumns: '220px 1fr',
        minHeight: 'calc(100vh - 60px)',
        margin: '-2rem',
    },
    sidebar: {
        background: '#1a1a2e',
        padding: '2rem 1rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5rem',
    },
    sidebarTitle: {
        color: '#fff',
        fontSize: '1.2rem',
        fontWeight: 'bold',
        marginBottom: '1.5rem',
        paddingLeft: '0.75rem',
    },
    nav: {
        display: 'flex',
        flexDirection: 'column',
        gap: '0.25rem',
        flex: 1,
    },
    navLink: {
        color: '#a8a8b3',
        padding: '0.75rem',
        borderRadius: '8px',
        fontSize: '0.95rem',
        transition: 'all 0.2s',
        textDecoration: 'none',
        display: 'block',
    },
    backLink: {
        color: '#e94560',
        padding: '0.75rem',
        fontSize: '0.9rem',
        textDecoration: 'none',
        marginTop: 'auto',
    },
    main: {
        padding: '2rem',
        background: '#f5f5f5',
        overflowY: 'auto',
    },
};

export default AdminDashboard;