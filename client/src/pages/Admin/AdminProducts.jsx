import { useState, useEffect } from 'react';
import { getProducts } from '../../services/productService';
import { getCategories } from '../../services/categoryService';
import { createProduct, updateProduct, deleteProduct } from '../../services/adminService';

const AdminProducts = () => {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Form state
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [price, setPrice] = useState('');
    const [category, setCategory] = useState('');
    const [brand, setBrand] = useState('');
    const [stock, setStock] = useState('');
    const [isFeatured, setIsFeatured] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [productsData, categoriesData] = await Promise.all([
                getProducts(),
                getCategories(),
            ]);
            setProducts(productsData.products);
            setCategories(categoriesData);
        } catch (err) {
            setError('Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setName(''); setDescription(''); setPrice('');
        setCategory(''); setBrand(''); setStock('');
        setIsFeatured(false); setEditingProduct(null);
    };

    const handleEdit = (product) => {
        setEditingProduct(product);
        setName(product.name);
        setDescription(product.description);
        setPrice(product.price);
        setCategory(product.category?._id || product.category);
        setBrand(product.brand || '');
        setStock(product.stock);
        setIsFeatured(product.isFeatured || false);
        setShowForm(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(''); setSuccess('');

        const productData = {
            name, description, price: Number(price),
            category, brand, stock: Number(stock), isFeatured,
        };

        try {
            if (editingProduct) {
                await updateProduct(editingProduct._id, productData);
                setSuccess('Product updated successfully!');
            } else {
                await createProduct(productData);
                setSuccess('Product created successfully!');
            }
            resetForm();
            setShowForm(false);
            loadData();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save product');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this product?')) return;
        try {
            await deleteProduct(id);
            setSuccess('Product deleted successfully!');
            loadData();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to delete product');
        }
    };

    if (loading) return <p style={styles.message}>Loading products...</p>;

    return (
        <div>
            <div style={styles.header}>
                <h2 style={styles.title}>Products Management</h2>
                <button style={styles.addBtn} onClick={() => { resetForm(); setShowForm(!showForm); }}>
                    {showForm ? '✕ Cancel' : '+ Add Product'}
                </button>
            </div>

            {error && <div style={styles.error}>{error}</div>}
            {success && <div style={styles.success}>{success}</div>}

            {/* ── Product Form ── */}
            {showForm && (
                <div style={styles.form}>
                    <h3 style={styles.formTitle}>{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
                    <form onSubmit={handleSubmit}>
                        <div style={styles.formGrid}>
                            <div style={styles.field}>
                                <label style={styles.label}>Product Name</label>
                                <input value={name} onChange={(e) => setName(e.target.value)}
                                    style={styles.input} required placeholder="iPhone 15 Pro" />
                            </div>
                            <div style={styles.field}>
                                <label style={styles.label}>Brand</label>
                                <input value={brand} onChange={(e) => setBrand(e.target.value)}
                                    style={styles.input} placeholder="Apple" />
                            </div>
                            <div style={styles.field}>
                                <label style={styles.label}>Price ($)</label>
                                <input type="number" value={price} onChange={(e) => setPrice(e.target.value)}
                                    style={styles.input} required placeholder="999" />
                            </div>
                            <div style={styles.field}>
                                <label style={styles.label}>Stock</label>
                                <input type="number" value={stock} onChange={(e) => setStock(e.target.value)}
                                    style={styles.input} required placeholder="50" />
                            </div>
                            <div style={styles.field}>
                                <label style={styles.label}>Category</label>
                                <select value={category} onChange={(e) => setCategory(e.target.value)}
                                    style={styles.input} required>
                                    <option value="">Select category</option>
                                    {categories.map((cat) => (
                                        <option key={cat._id} value={cat._id}>{cat.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div style={styles.field}>
                                <label style={styles.label}>Featured</label>
                                <select value={isFeatured} onChange={(e) => setIsFeatured(e.target.value === 'true')}
                                    style={styles.input}>
                                    <option value="false">No</option>
                                    <option value="true">Yes</option>
                                </select>
                            </div>
                        </div>
                        <div style={styles.field}>
                            <label style={styles.label}>Description</label>
                            <textarea value={description} onChange={(e) => setDescription(e.target.value)}
                                style={{ ...styles.input, height: '80px', resize: 'vertical' }}
                                required placeholder="Product description..." />
                        </div>
                        <button type="submit" style={styles.submitBtn}>
                            {editingProduct ? 'Update Product' : 'Create Product'}
                        </button>
                    </form>
                </div>
            )}

            {/* ── Products Table ── */}
            <div style={styles.tableWrapper}>
                <table style={styles.table}>
                    <thead>
                        <tr>
                            <th style={styles.th}>Product</th>
                            <th style={styles.th}>Category</th>
                            <th style={styles.th}>Price</th>
                            <th style={styles.th}>Stock</th>
                            <th style={styles.th}>Rating</th>
                            <th style={styles.th}>Featured</th>
                            <th style={styles.th}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.map((product) => (
                            <tr key={product._id}>
                                <td style={styles.td}>
                                    <div style={styles.productName}>{product.name}</div>
                                    <div style={styles.productBrand}>{product.brand}</div>
                                </td>
                                <td style={styles.td}>{product.category?.name}</td>
                                <td style={styles.td}>${product.price}</td>
                                <td style={styles.td}>
                                    <span style={{ color: product.stock < 10 ? '#e74c3c' : '#27ae60' }}>
                                        {product.stock}
                                    </span>
                                </td>
                                <td style={styles.td}>⭐ {product.rating.toFixed(1)}</td>
                                <td style={styles.td}>
                                    {product.isFeatured ? '✅' : '❌'}
                                </td>
                                <td style={styles.td}>
                                    <div style={styles.actionBtns}>
                                        <button style={styles.editBtn} onClick={() => handleEdit(product)}>Edit</button>
                                        <button style={styles.deleteBtn} onClick={() => handleDelete(product._id)}>Delete</button>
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
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
    title: { fontSize: '1.5rem', fontWeight: 'bold', color: '#1a1a2e' },
    addBtn: {
        padding: '0.6rem 1.2rem', background: '#e94560', color: '#fff',
        border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600',
    },
    error: { background: '#ffe0e0', color: '#c0392b', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem' },
    success: { background: '#e8f5e9', color: '#27ae60', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem' },
    form: { background: '#fff', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', marginBottom: '1.5rem' },
    formTitle: { fontSize: '1.1rem', fontWeight: '600', marginBottom: '1.2rem', color: '#1a1a2e' },
    formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '1rem' },
    field: { marginBottom: '0.75rem' },
    label: { display: 'block', fontSize: '0.85rem', fontWeight: '500', color: '#444', marginBottom: '0.3rem' },
    input: { width: '100%', padding: '0.6rem 0.75rem', border: '1px solid #ddd', borderRadius: '6px', fontSize: '0.9rem', boxSizing: 'border-box' },
    submitBtn: { padding: '0.75rem 2rem', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' },
    tableWrapper: { background: '#fff', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', overflow: 'hidden' },
    table: { width: '100%', borderCollapse: 'collapse' },
    th: { padding: '0.75rem 1rem', textAlign: 'left', fontSize: '0.8rem', color: '#888', textTransform: 'uppercase', borderBottom: '1px solid #eee', background: '#f9f9f9' },
    td: { padding: '0.85rem 1rem', fontSize: '0.9rem', borderBottom: '1px solid #f5f5f5' },
    productName: { fontWeight: '600', color: '#1a1a2e' },
    productBrand: { fontSize: '0.8rem', color: '#888' },
    actionBtns: { display: 'flex', gap: '0.5rem' },
    editBtn: { padding: '0.35rem 0.75rem', background: '#3498db', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' },
    deleteBtn: { padding: '0.35rem 0.75rem', background: '#e74c3c', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' },
    message: { color: '#666', textAlign: 'center', padding: '2rem' },
};

export default AdminProducts;