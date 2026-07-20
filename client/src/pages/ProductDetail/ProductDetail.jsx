import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getProductById, addReview } from '../../services/productService';
import { addToCart } from '../../store/slices/cartSlice';

const ProductDetail = () => {
    const { id } = useParams();   // gets the product ID from the URL
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const { userInfo } = useSelector((state) => state.auth);

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [qty, setQty] = useState(1);

    // Review form state
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');
    const [reviewLoading, setReviewLoading] = useState(false);
    const [reviewError, setReviewError] = useState('');
    const [reviewSuccess, setReviewSuccess] = useState('');

    useEffect(() => {
        const loadProduct = async () => {
            try {
                const data = await getProductById(id);
                setProduct(data);
            } catch (err) {
                setError('Product not found');
            } finally {
                setLoading(false);
            }
        };
        loadProduct();
    }, [id]);

    const handleAddToCart = () => {
        dispatch(addToCart({ ...product, qty }));
        navigate('/cart');
    };

    const handleReviewSubmit = async (e) => {
        e.preventDefault();
        setReviewError('');
        setReviewSuccess('');
        setReviewLoading(true);

        try {
            await addReview(id, { rating, comment });
            setReviewSuccess('Review submitted successfully!');
            setComment('');
            setRating(5);

            // Refresh product to show new review
            const updated = await getProductById(id);
            setProduct(updated);
        } catch (err) {
            setReviewError(err.response?.data?.message || 'Failed to submit review');
        } finally {
            setReviewLoading(false);
        }
    };

    if (loading) return <p style={styles.message}>Loading product...</p>;
    if (error) return <p style={styles.errorMsg}>{error}</p>;
    if (!product) return null;

    return (
        <div style={styles.container}>
            {/* ── Product Info ── */}
            <div style={styles.topSection}>
                {/* Image */}
                <div style={styles.imgBox}>
                    {product.images?.length > 0 ? (
                        <img src={product.images[0].url} alt={product.name} style={styles.img} />
                    ) : (
                        <div style={styles.noImg}>📦</div>
                    )}
                </div>

                {/* Details */}
                <div style={styles.info}>
                    <span style={styles.category}>{product.category?.name}</span>
                    <h1 style={styles.name}>{product.name}</h1>
                    <p style={styles.brand}>Brand: {product.brand || 'N/A'}</p>

                    {/* Rating */}
                    <div style={styles.ratingRow}>
                        <span style={styles.stars}>
                            {'★'.repeat(Math.round(product.rating))}
                            {'☆'.repeat(5 - Math.round(product.rating))}
                        </span>
                        <span style={styles.ratingText}>
                            {product.rating.toFixed(1)} ({product.numReviews} reviews)
                        </span>
                    </div>

                    {/* Price */}
                    <div style={styles.priceRow}>
                        {product.discountPrice > 0 ? (
                            <>
                                <span style={styles.discountPrice}>${product.discountPrice}</span>
                                <span style={styles.originalPrice}>${product.price}</span>
                                <span style={styles.saveBadge}>
                                    Save ${(product.price - product.discountPrice).toFixed(2)}
                                </span>
                            </>
                        ) : (
                            <span style={styles.price}>${product.price}</span>
                        )}
                    </div>

                    {/* Description */}
                    <p style={styles.description}>{product.description}</p>

                    {/* Stock */}
                    <p style={product.stock > 0 ? styles.inStock : styles.outOfStock}>
                        {product.stock > 0 ? `✅ In Stock (${product.stock} available)` : '❌ Out of Stock'}
                    </p>

                    {/* Quantity selector */}
                    {product.stock > 0 && (
                        <div style={styles.qtyRow}>
                            <label style={styles.qtyLabel}>Quantity:</label>
                            <select
                                value={qty}
                                onChange={(e) => setQty(Number(e.target.value))}
                                style={styles.qtySelect}
                            >
                                {[...Array(Math.min(product.stock, 10)).keys()].map((x) => (
                                    <option key={x + 1} value={x + 1}>{x + 1}</option>
                                ))}
                            </select>
                        </div>
                    )}

                    {/* Add to Cart */}
                    <button
                        style={product.stock === 0 ? { ...styles.cartBtn, opacity: 0.5 } : styles.cartBtn}
                        onClick={handleAddToCart}
                        disabled={product.stock === 0}
                    >
                        🛒 Add to Cart
                    </button>
                </div>
            </div>

            {/* ── Reviews Section ── */}
            <div style={styles.reviewsSection}>
                <h2 style={styles.reviewsTitle}>Customer Reviews</h2>

                {/* Existing Reviews */}
                {product.reviews.length === 0 ? (
                    <p style={styles.message}>No reviews yet. Be the first to review!</p>
                ) : (
                    <div style={styles.reviewsList}>
                        {product.reviews.map((review) => (
                            <div key={review._id} style={styles.reviewCard}>
                                <div style={styles.reviewHeader}>
                                    <span style={styles.reviewerName}>{review.name}</span>
                                    <span style={styles.reviewStars}>
                                        {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                                    </span>
                                </div>
                                <p style={styles.reviewComment}>{review.comment}</p>
                                <p style={styles.reviewDate}>
                                    {new Date(review.createdAt).toLocaleDateString()}
                                </p>
                            </div>
                        ))}
                    </div>
                )}

                {/* Write a Review — only for logged in users */}
                {userInfo ? (
                    <div style={styles.reviewForm}>
                        <h3 style={styles.reviewFormTitle}>Write a Review</h3>

                        {reviewError && <div style={styles.error}>{reviewError}</div>}
                        {reviewSuccess && <div style={styles.success}>{reviewSuccess}</div>}

                        <form onSubmit={handleReviewSubmit}>
                            <div style={styles.field}>
                                <label style={styles.label}>Rating</label>
                                <select
                                    value={rating}
                                    onChange={(e) => setRating(Number(e.target.value))}
                                    style={styles.select}
                                >
                                    {[5, 4, 3, 2, 1].map((r) => (
                                        <option key={r} value={r}>{'★'.repeat(r)} {r} Star{r > 1 ? 's' : ''}</option>
                                    ))}
                                </select>
                            </div>

                            <div style={styles.field}>
                                <label style={styles.label}>Comment</label>
                                <textarea
                                    value={comment}
                                    onChange={(e) => setComment(e.target.value)}
                                    placeholder="Share your experience with this product..."
                                    style={styles.textarea}
                                    rows={4}
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                style={reviewLoading ? { ...styles.submitBtn, opacity: 0.7 } : styles.submitBtn}
                                disabled={reviewLoading}
                            >
                                {reviewLoading ? 'Submitting...' : 'Submit Review'}
                            </button>
                        </form>
                    </div>
                ) : (
                    <p style={styles.loginPrompt}>
                        <span
                            style={styles.loginLink}
                            onClick={() => navigate('/login')}
                        >
                            Login
                        </span>{' '}
                        to write a review
                    </p>
                )}
            </div>
        </div>
    );
};

const styles = {
    container: { maxWidth: '1000px', margin: '0 auto' },
    topSection: {
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '3rem',
        marginBottom: '3rem',
        background: '#fff',
        padding: '2rem',
        borderRadius: '12px',
        boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
    },
    imgBox: {
        height: '380px',
        background: '#f0f0f0',
        borderRadius: '12px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
    },
    img: { width: '100%', height: '100%', objectFit: 'cover' },
    noImg: { fontSize: '6rem' },
    info: { display: 'flex', flexDirection: 'column', gap: '0.75rem' },
    category: { fontSize: '0.8rem', color: '#e94560', textTransform: 'uppercase', fontWeight: '600' },
    name: { fontSize: '1.8rem', fontWeight: 'bold', color: '#1a1a2e' },
    brand: { color: '#666', fontSize: '0.9rem' },
    ratingRow: { display: 'flex', alignItems: 'center', gap: '0.5rem' },
    stars: { color: '#f39c12', fontSize: '1.1rem' },
    ratingText: { color: '#666', fontSize: '0.9rem' },
    priceRow: { display: 'flex', alignItems: 'center', gap: '0.75rem' },
    price: { fontSize: '2rem', fontWeight: 'bold', color: '#1a1a2e' },
    discountPrice: { fontSize: '2rem', fontWeight: 'bold', color: '#e94560' },
    originalPrice: { fontSize: '1.2rem', color: '#888', textDecoration: 'line-through' },
    saveBadge: { background: '#e8f5e9', color: '#27ae60', padding: '2px 8px', borderRadius: '4px', fontSize: '0.85rem' },
    description: { color: '#555', lineHeight: '1.6', fontSize: '0.95rem' },
    inStock: { color: '#27ae60', fontWeight: '500' },
    outOfStock: { color: '#e74c3c', fontWeight: '500' },
    qtyRow: { display: 'flex', alignItems: 'center', gap: '1rem' },
    qtyLabel: { fontWeight: '500', fontSize: '0.95rem' },
    qtySelect: { padding: '0.5rem', border: '1px solid #ddd', borderRadius: '6px', fontSize: '0.95rem' },
    cartBtn: {
        padding: '0.85rem 2rem', background: '#e94560', color: '#fff',
        border: 'none', borderRadius: '8px', fontSize: '1rem',
        fontWeight: '600', cursor: 'pointer', marginTop: '0.5rem',
    },
    reviewsSection: {
        background: '#fff', padding: '2rem',
        borderRadius: '12px', boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
    },
    reviewsTitle: { fontSize: '1.4rem', fontWeight: 'bold', marginBottom: '1.5rem', color: '#1a1a2e' },
    reviewsList: { display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' },
    reviewCard: { background: '#f9f9f9', padding: '1rem', borderRadius: '8px', border: '1px solid #eee' },
    reviewHeader: { display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' },
    reviewerName: { fontWeight: '600', color: '#1a1a2e' },
    reviewStars: { color: '#f39c12' },
    reviewComment: { color: '#555', marginBottom: '0.4rem', lineHeight: '1.5' },
    reviewDate: { color: '#aaa', fontSize: '0.8rem' },
    reviewForm: { borderTop: '1px solid #eee', paddingTop: '1.5rem', marginTop: '1.5rem' },
    reviewFormTitle: { fontSize: '1.1rem', fontWeight: '600', marginBottom: '1rem', color: '#1a1a2e' },
    field: { marginBottom: '1rem' },
    label: { display: 'block', marginBottom: '0.4rem', fontSize: '0.9rem', fontWeight: '500', color: '#444' },
    select: { padding: '0.6rem', border: '1px solid #ddd', borderRadius: '6px', fontSize: '0.95rem', width: '200px' },
    textarea: { width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '8px', fontSize: '0.95rem', resize: 'vertical', boxSizing: 'border-box' },
    submitBtn: { padding: '0.75rem 2rem', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '0.95rem', fontWeight: '600', cursor: 'pointer' },
    error: { background: '#ffe0e0', color: '#c0392b', padding: '0.75rem', borderRadius: '6px', marginBottom: '1rem', fontSize: '0.9rem' },
    success: { background: '#e8f5e9', color: '#27ae60', padding: '0.75rem', borderRadius: '6px', marginBottom: '1rem', fontSize: '0.9rem' },
    message: { color: '#666', padding: '1rem 0' },
    errorMsg: { color: '#c0392b', textAlign: 'center', padding: '2rem' },
    loginPrompt: { color: '#666', marginTop: '1.5rem', borderTop: '1px solid #eee', paddingTop: '1.5rem' },
    loginLink: { color: '#e94560', cursor: 'pointer', fontWeight: '500' },
};

export default ProductDetail;