import api from './api';

export const getProducts = async (params = {}) => {
    const { data } = await api.get('/products', { params });
    return data;
};

export const getProductById = async (id) => {
    const { data } = await api.get(`/products/${id}`);
    return data;
};

export const getFeaturedProducts = async () => {
    const { data } = await api.get('/products/featured');
    return data;
};

export const addReview = async (productId, review) => {
    const { data } = await api.post(`/products/${productId}/reviews`, review);
    return data;
};