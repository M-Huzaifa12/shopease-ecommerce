import api from './api';

// ─── STATS ───────────────────────────────────────────────
export const getAdminStats = async () => {
    const { data } = await api.get('/orders/stats');
    return data;
};

// ─── USERS ───────────────────────────────────────────────
export const getAllUsers = async () => {
    const { data } = await api.get('/users');
    return data;
};

export const updateUserRole = async (userId, role) => {
    const { data } = await api.put(`/users/${userId}/role`, { role });
    return data;
};

export const deleteUser = async (userId) => {
    const { data } = await api.delete(`/users/${userId}`);
    return data;
};

// ─── PRODUCTS ────────────────────────────────────────────
export const createProduct = async (productData) => {
    const { data } = await api.post('/products', productData);
    return data;
};

export const updateProduct = async (id, productData) => {
    const { data } = await api.put(`/products/${id}`, productData);
    return data;
};

export const deleteProduct = async (id) => {
    const { data } = await api.delete(`/products/${id}`);
    return data;
};

// ─── ORDERS ──────────────────────────────────────────────
export const getAllOrders = async () => {
    const { data } = await api.get('/orders');
    return data;
};

export const updateOrderStatus = async (id, status) => {
    const { data } = await api.put(`/orders/${id}/status`, { status });
    return data;
};

export const deliverOrder = async (id) => {
    const { data } = await api.put(`/orders/${id}/deliver`);
    return data;
};

// ─── CATEGORIES ──────────────────────────────────────────
export const createCategory = async (categoryData) => {
    const { data } = await api.post('/categories', categoryData);
    return data;
};

export const updateCategory = async (id, categoryData) => {
    const { data } = await api.put(`/categories/${id}`, categoryData);
    return data;
};

export const deleteCategory = async (id) => {
    const { data } = await api.delete(`/categories/${id}`);
    return data;
};