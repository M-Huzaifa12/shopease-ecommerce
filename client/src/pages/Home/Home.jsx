import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getProducts, getFeaturedProducts } from '../../services/productService';
import { useDispatch } from 'react-redux';
import { addToCart } from '../../store/slices/cartSlice';

const Home = () => {
    const [products, setProducts] = useState([]);
    const [featured, setFeatured] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [searchInput, setSearchInput] = useState('');

    const navigate = useNavigate();
    const dispatch = useDispatch();

    // Fetch featured products once on mount
    useEffect(() => {
        const loadFeatured = async () => {
            try {
                const data = await getFeaturedProducts();
                setFeatured(data);
            } catch (err) {
                console.error('Failed to load featured products', err);
            }
        };
        loadFeatured();
    }, []);

    // Fetch all products — re-runs when search changes
    useEffect(() => {
        const loadProducts = async () => {
            setLoading(true);
            try {
                const data = await getProducts({ search });
                setProducts(data.products);
            } catch (err) {
                setError('Failed to load products');
            } finally {
                setLoading(false);
            }
        };
        loadProducts();
    }, [search]);

    const handleSearch = (e) => {
        e.preventDefault();
        setSearch(searchInput);
    };

    const handleAddToCart = (product) => {
        dispatch(addToCart(product));
    };

    return (
        <div>
            {/* ── Hero Section ── */}
            <div style={styles.hero}>
                <h1 style={styles.heroTitle}>Welcome to ShopEase</h1>
                <p style={styles.heroSub}>Discover amazing products at unbeatable prices</p>

                {/* Search Bar */}
                <form onSubmit={handleSearch} style={styles.searchForm}>
                    <input
                        type="text"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        placeholder="Search for products..."
                        style={styles.searchInput}
                    />
                    <button type="submit" style={styles.searchBtn}>Search</button>
                </form>
            </div>

            {/* ── Featured Products ── */}
            {featured.length > 0 && (
                <section style={styles.section}>
                    <h2 style={styles.sectionTitle}>⭐ Featured Products</h2>
                    <div style={styles.grid}>
                        {featured.map((product) => (
                            <ProductCard
                                key={product._id}
                                product={product}
                                onView={() => navigate(`/product/${product._id}`)}
                                onAddToCart={() => handleAddToCart(product)}
                            />
                        ))}
                    </div>
                </section>
            )}

            {/* ── All Products ── */}
            <section style={styles.section}>
                <h2 style={styles.sectionTitle}>
                    {search ? `Results for "${search}"` : 'All Products'}
                </h2>

                {loading ? (
                    <p style={styles.message}>Loading products...</p>
                ) : error ? (
                    <p style={styles.errorMsg}>{error}</p>
                ) : products.length === 0 ? (
                    <p style={styles.message}>No products found.</p>
                ) : (
                    <div style={styles.grid}>
                        {products.map((product) => (
                            <ProductCard
                                key={product._id}
                                product={product}
                                onView={() => navigate(`/product/${product._id}`)}
                                onAddToCart={() => handleAddToCart(product)}
                            />
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
};

// ── Product Card Component ──────────────────────────────
const ProductCard = ({ product, onView, onAddToCart }) => {
    return (
        <div style={styles.card}>
            {/* Product Image placeholder */}
            <div style={styles.imgBox} onClick={onView}>
                {product.images?.length > 0 ? (
                    <img src={product.images[0].url} alt={product.name} style={styles.img} />
                ) : (
                    <div style={styles.noImg}>📦</div>
                )}
            </div>

            <div style={styles.cardBody}>
                {/* Category */}
                <span style={styles.category}>
                    {product.category?.name || 'Uncategorized'}
                </span>

                {/* Name */}
                <h3 style={styles.productName} onClick={onView}>
                    {product.name}
                </h3>

                {/* Rating */}
                <div style={styles.rating}>
                    {'★'.repeat(Math.round(product.rating))}
                    {'☆'.repeat(5 - Math.round(product.rating))}
                    <span style={styles.ratingCount}>({product.numReviews})</span>
                </div>

                {/* Price */}
                <div style={styles.priceRow}>
                    {product.discountPrice > 0 ? (
                        <>
                            <span style={styles.discountPrice}>${product.discountPrice}</span>
                            <span style={styles.originalPrice}>${product.price}</span>
                        </>
                    ) : (
                        <span style={styles.price}>${product.price}</span>
                    )}
                </div>

                {/* Stock */}
                <p style={styles.stock}>
                    {product.stock > 0 ? `${product.stock} in stock` : '❌ Out of stock'}
                </p>

                {/* Buttons */}
                <div style={styles.btnRow}>
                    <button onClick={onView} style={styles.viewBtn}>View</button>
                    <button
                        onClick={onAddToCart}
                        style={product.stock === 0 ? { ...styles.cartBtn, opacity: 0.5 } : styles.cartBtn}
                        disabled={product.stock === 0}
                    >
                        Add to Cart
                    </button>
                </div>
            </div>
        </div>
    );
};

// ── Styles ──────────────────────────────────────────────
const styles = {
    hero: {
        background: 'linear-gradient(135deg, #1a1a2e, #16213e)',
        color: '#fff',
        padding: '4rem 2rem',
        textAlign: 'center',
        borderRadius: '12px',
        marginBottom: '2rem',
    },
    heroTitle: {
        fontSize: '2.5rem',
        fontWeight: 'bold',
        marginBottom: '0.75rem',
    },
    heroSub: {
        fontSize: '1.1rem',
        color: '#a8a8b3',
        marginBottom: '2rem',
    },
    searchForm: {
        display: 'flex',
        justifyContent: 'center',
        gap: '0.75rem',
        maxWidth: '500px',
        margin: '0 auto',
    },
    searchInput: {
        flex: 1,
        padding: '0.75rem 1rem',
        borderRadius: '8px',
        border: 'none',
        fontSize: '1rem',
        outline: 'none',
    },
    searchBtn: {
        padding: '0.75rem 1.5rem',
        background: '#e94560',
        color: '#fff',
        border: 'none',
        borderRadius: '8px',
        fontSize: '1rem',
        cursor: 'pointer',
        fontWeight: '600',
    },
    section: {
        marginBottom: '3rem',
    },
    sectionTitle: {
        fontSize: '1.5rem',
        fontWeight: 'bold',
        marginBottom: '1.5rem',
        color: '#1a1a2e',
    },
    grid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
        gap: '1.5rem',
    },
    card: {
        background: '#fff',
        borderRadius: '12px',
        boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
        overflow: 'hidden',
        transition: 'transform 0.2s',
        cursor: 'pointer',
    },
    imgBox: {
        height: '200px',
        background: '#f0f0f0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
    },
    img: {
        width: '100%',
        height: '100%',
        objectFit: 'cover',
    },
    noImg: {
        fontSize: '4rem',
    },
    cardBody: {
        padding: '1rem',
    },
    category: {
        fontSize: '0.75rem',
        color: '#e94560',
        textTransform: 'uppercase',
        fontWeight: '600',
        letterSpacing: '0.05em',
    },
    productName: {
        fontSize: '1rem',
        fontWeight: '600',
        margin: '0.4rem 0',
        color: '#1a1a2e',
        cursor: 'pointer',
    },
    rating: {
        color: '#f39c12',
        fontSize: '0.9rem',
        marginBottom: '0.5rem',
    },
    ratingCount: {
        color: '#888',
        fontSize: '0.8rem',
        marginLeft: '4px',
    },
    priceRow: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        marginBottom: '0.4rem',
    },
    price: {
        fontSize: '1.2rem',
        fontWeight: 'bold',
        color: '#1a1a2e',
    },
    discountPrice: {
        fontSize: '1.2rem',
        fontWeight: 'bold',
        color: '#e94560',
    },
    originalPrice: {
        fontSize: '0.9rem',
        color: '#888',
        textDecoration: 'line-through',
    },
    stock: {
        fontSize: '0.8rem',
        color: '#27ae60',
        marginBottom: '0.75rem',
    },
    btnRow: {
        display: 'flex',
        gap: '0.5rem',
    },
    viewBtn: {
        flex: 1,
        padding: '0.5rem',
        background: 'transparent',
        border: '1px solid #1a1a2e',
        borderRadius: '6px',
        cursor: 'pointer',
        fontSize: '0.85rem',
        fontWeight: '500',
    },
    cartBtn: {
        flex: 2,
        padding: '0.5rem',
        background: '#1a1a2e',
        color: '#fff',
        border: 'none',
        borderRadius: '6px',
        cursor: 'pointer',
        fontSize: '0.85rem',
        fontWeight: '500',
    },
    message: {
        color: '#666',
        textAlign: 'center',
        padding: '2rem',
    },
    errorMsg: {
        color: '#c0392b',
        textAlign: 'center',
        padding: '2rem',
    },
};

export default Home;