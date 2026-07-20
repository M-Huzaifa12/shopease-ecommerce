import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../store/slices/authSlice';
import { clearCart } from '../../store/slices/cartSlice';
import { logoutUser } from '../../services/authService';

const Navbar = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    // Read from Redux store
    const { userInfo } = useSelector((state) => state.auth);
    const { totalItems } = useSelector((state) => state.cart);

    const handleLogout = async () => {
        try {
            await logoutUser();          // clears the JWT cookie on the server
            dispatch(logout());          // clears user from Redux + localStorage
            dispatch(clearCart());       // clears cart from Redux + localStorage
            navigate('/login');
        } catch (error) {
            console.error('Logout failed', error);
        }
    };

    return (
        <nav style={styles.nav}>
            {/* Logo */}
            <Link to="/" style={styles.logo}>
                🛒 ShopEase
            </Link>

            {/* Nav Links */}
            <div style={styles.links}>
                <Link to="/" style={styles.link}>Home</Link>

                {/* Cart with item count */}
                <Link to="/cart" style={styles.link}>
                    Cart {totalItems > 0 && (
                        <span style={styles.badge}>{totalItems}</span>
                    )}
                </Link>
                {userInfo && <Link to="/orders" style={styles.link}>Orders</Link>}
                {/* Show different options based on login state */}
                {userInfo ? (
                    <>
                        <span style={styles.username}>Hi, {userInfo.name.split(' ')[0]}</span>
                        {userInfo.role === 'admin' && (
                            <Link to="/admin" style={styles.link}>Admin</Link>
                        )}
                        <button onClick={handleLogout} style={styles.logoutBtn}>
                            Logout
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/login" style={styles.link}>Login</Link>
                        <Link to="/register" style={styles.link}>Register</Link>
                    </>
                )}
            </div>
        </nav>
    );
};

const styles = {
    nav: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '0 2rem',
        height: '60px',
        backgroundColor: '#1a1a2e',
        color: '#fff',
        position: 'sticky',
        top: 0,
        zIndex: 1000,
    },
    logo: {
        fontSize: '1.4rem',
        fontWeight: 'bold',
        color: '#e94560',
    },
    links: {
        display: 'flex',
        alignItems: 'center',
        gap: '1.5rem',
    },
    link: {
        color: '#fff',
        fontSize: '0.95rem',
        position: 'relative',
    },
    badge: {
        backgroundColor: '#e94560',
        color: '#fff',
        borderRadius: '50%',
        padding: '1px 6px',
        fontSize: '0.75rem',
        marginLeft: '4px',
    },
    username: {
        color: '#a8a8b3',
        fontSize: '0.95rem',
    },
    logoutBtn: {
        background: 'none',
        border: '1px solid #e94560',
        color: '#e94560',
        padding: '4px 12px',
        borderRadius: '4px',
        cursor: 'pointer',
        fontSize: '0.9rem',
    },
};

export default Navbar;