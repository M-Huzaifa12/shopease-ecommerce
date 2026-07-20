import { createSlice } from '@reduxjs/toolkit';

const cartFromStorage = localStorage.getItem('cartItems')
    ? JSON.parse(localStorage.getItem('cartItems'))
    : [];

const initialState = {
    cartItems: cartFromStorage,
    totalItems: cartFromStorage.reduce((acc, item) => acc + item.qty, 0),
    totalPrice: cartFromStorage.reduce((acc, item) => acc + item.price * item.qty, 0),
};

const cartSlice = createSlice({
    name: 'cart',
    initialState,
    reducers: {
        addToCart: (state, action) => {
            const item = action.payload;
            const existingItem = state.cartItems.find((x) => x._id === item._id);

            if (existingItem) {
                // If item already in cart, increase quantity
                existingItem.qty += 1;
            } else {
                // Add new item with qty 1
                state.cartItems.push({ ...item, qty: 1 });
            }

            // Recalculate totals
            state.totalItems = state.cartItems.reduce((acc, x) => acc + x.qty, 0);
            state.totalPrice = state.cartItems.reduce((acc, x) => acc + x.price * x.qty, 0);

            localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
        },
        removeFromCart: (state, action) => {
            state.cartItems = state.cartItems.filter((x) => x._id !== action.payload);

            state.totalItems = state.cartItems.reduce((acc, x) => acc + x.qty, 0);
            state.totalPrice = state.cartItems.reduce((acc, x) => acc + x.price * x.qty, 0);

            localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
        },
        updateQty: (state, action) => {
            const { id, qty } = action.payload;
            const item = state.cartItems.find((x) => x._id === id);
            if (item) {
                item.qty = qty;
            }

            state.totalItems = state.cartItems.reduce((acc, x) => acc + x.qty, 0);
            state.totalPrice = state.cartItems.reduce((acc, x) => acc + x.price * x.qty, 0);

            localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
        },
        clearCart: (state) => {
            state.cartItems = [];
            state.totalItems = 0;
            state.totalPrice = 0;
            localStorage.removeItem('cartItems');
        },
    },
});

export const { addToCart, removeFromCart, updateQty, clearCart } = cartSlice.actions;
export default cartSlice.reducer;