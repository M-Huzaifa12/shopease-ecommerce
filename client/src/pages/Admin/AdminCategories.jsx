import { useState, useEffect } from 'react';
import { getCategories } from '../../services/categoryService';
import { createCategory, updateCategory, deleteCategory } from '../../services/adminService';

const AdminCategories = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Form state
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');

    useEffect(() => {
        loadCategories();
    }, []);

    const loadCategories = async () => {
        try {
            const data = await getCategories();
            setCategories(data);
        } catch (err) {
            setError('Failed to load categories');
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setName('');
        setDescription('');
        setEditingCategory(null);
    };

    const handleEdit = (category) => {
        setEditingCategory(category);
        setName(category.name);
        setDescription(category.description || '');
        setShowForm(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(''); setSuccess('');
        try {
            if (editingCategory) {
                await updateCategory(editingCategory._id, { name, description });
                setSuccess('Category updated successfully!');
            } else {
                await createCategory({ name, description });
                setSuccess('Category created successfully!');
            }
            resetForm();
            setShowForm(false);
            loadCategories();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save category');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure? This will fail if products are using this category.')) return;
        try {
            await deleteCategory(id);
            setSuccess('Category deleted successfully!');
            loadCategories();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to delete category');
        }
    };

    if (loading) return <p style={styles.message}>Loading categories...</p>;

    return (
        <div>
            <div style={styles.header}>
                <h2 style={styles.title}>Categories Management</h2>
                <button
                    style={styles.addBtn}
                    onClick={() => { resetForm(); setShowForm(!showForm); }}
                >
                    {showForm ? '✕ Cancel' : '+ Add Category'}
                </button>
            </div>

            {error && <div style={styles.error}>{error}</div>}
            {success && <div style={styles.success}>{success}</div>}

            {/* ── Category Form ── */}
            {showForm && (
                <div style={styles.form}>
                    <h3 style={styles.formTitle}>
                        {editingCategory ? 'Edit Category' : 'Add New Category'}
                    </h3>
                    <form onSubmit={handleSubmit}>
                        <div style={styles.formGrid}>
                            <div style={styles.field}>
                                <label style={styles.label}>Category Name</label>
                                <input
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    style={styles.input}
                                    required
                                    placeholder="Electronics"
                                />
                            </div>
                            <div style={styles.field}>
                                <label style={styles.label}>Description</label>
                                <input
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    style={styles.input}
                                    placeholder="Category description"
                                />
                            </div>
                        </div>
                        <button type="submit" style={styles.submitBtn}>
                            {editingCategory ? 'Update Category' : 'Create Category'}
                        </button>
                    </form>
                </div>
            )}

            {/* ── Categories Grid ── */}
            <div style={styles.grid}>
                {categories.map((category) => (
                    <div key={category._id} style={styles.card}>
                        <div style={styles.cardIcon}>🗂️</div>
                        <div style={styles.cardBody}>
                            <h3 style={styles.categoryName}>{category.name}</h3>
                            <p style={styles.categorySlug}>/{category.slug}</p>
                            <p style={styles.categoryDesc}>
                                {category.description || 'No description'}
                            </p>
                        </div>
                        <div style={styles.cardActions}>
                            <button
                                style={styles.editBtn}
                                onClick={() => handleEdit(category)}
                            >
                                Edit
                            </button>
                            <button
                                style={styles.deleteBtn}
                                onClick={() => handleDelete(category._id)}
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const styles = {
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
    title: { fontSize: '1.5rem', fontWeight: 'bold', color: '#1a1a2e' },
    addBtn: { padding: '0.6rem 1.2rem', background: '#e94560', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' },
    error: { background: '#ffe0e0', color: '#c0392b', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem' },
    success: { background: '#e8f5e9', color: '#27ae60', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem' },
    form: { background: '#fff', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', marginBottom: '1.5rem' },
    formTitle: { fontSize: '1.1rem', fontWeight: '600', marginBottom: '1rem', color: '#1a1a2e' },
    formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' },
    field: { marginBottom: '0.5rem' },
    label: { display: 'block', fontSize: '0.85rem', fontWeight: '500', color: '#444', marginBottom: '0.3rem' },
    input: { width: '100%', padding: '0.6rem 0.75rem', border: '1px solid #ddd', borderRadius: '6px', fontSize: '0.9rem', boxSizing: 'border-box' },
    submitBtn: { padding: '0.75rem 2rem', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' },
    grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem' },
    card: { background: '#fff', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' },
    cardIcon: { fontSize: '2rem' },
    cardBody: { flex: 1 },
    categoryName: { fontSize: '1.1rem', fontWeight: '600', color: '#1a1a2e', marginBottom: '0.25rem' },
    categorySlug: { fontSize: '0.8rem', color: '#e94560', marginBottom: '0.5rem' },
    categoryDesc: { fontSize: '0.85rem', color: '#666' },
    cardActions: { display: 'flex', gap: '0.5rem' },
    editBtn: { flex: 1, padding: '0.4rem', background: '#3498db', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem' },
    deleteBtn: { flex: 1, padding: '0.4rem', background: '#e74c3c', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem' },
    message: { color: '#666', textAlign: 'center', padding: '2rem' },
};

export default AdminCategories;