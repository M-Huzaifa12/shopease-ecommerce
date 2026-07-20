const Order = require('../models/Order');
const Product = require('../models/Product');

// ─── CREATE ORDER ─────────────────────────────────────────
// POST /api/orders
const createOrder = async (req, res) => {
    try {
        const { orderItems, shippingAddress, paymentMethod, itemsPrice, shippingPrice, totalPrice } = req.body;

        if (!orderItems || orderItems.length === 0) {
            return res.status(400).json({ message: 'No order items' });
        }

        // Verify stock availability for each item
        for (const item of orderItems) {
            const product = await Product.findById(item.product);
            if (!product) {
                return res.status(404).json({ message: `Product not found: ${item.name}` });
            }
            if (product.stock < item.qty) {
                return res.status(400).json({
                    message: `Insufficient stock for ${product.name}. Available: ${product.stock}`,
                });
            }
        }

        // Create the order
        const order = await Order.create({
            user: req.user._id,
            orderItems,
            shippingAddress,
            paymentMethod,
            itemsPrice,
            shippingPrice,
            totalPrice,
        });

        // Decrease stock for each ordered product
        for (const item of orderItems) {
            await Product.findByIdAndUpdate(item.product, {
                $inc: { stock: -item.qty },  // $inc decrements stock by qty
            });
        }

        res.status(201).json(order);

    } catch (error) {
        console.error('Create order error:', error);
        res.status(500).json({ message: error.message });
    }
};

// ─── GET MY ORDERS ────────────────────────────────────────
// GET /api/orders/myorders
const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user._id })
            .sort({ createdAt: -1 });  // newest first
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── GET ORDER BY ID ──────────────────────────────────────
// GET /api/orders/:id
const getOrderById = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id)
            .populate('user', 'name email');

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        // Users can only see their own orders — admins can see all
        if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized to view this order' });
        }

        res.json(order);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── UPDATE ORDER TO PAID ─────────────────────────────────
// PUT /api/orders/:id/pay
const updateOrderToPaid = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        // Update payment details
        order.isPaid = true;
        order.paidAt = Date.now();
        order.status = 'processing';
        order.paymentResult = {
            id: req.body.id,
            status: req.body.status,
            updateTime: req.body.update_time,
            razorpayOrderId: req.body.razorpayOrderId,
        };

        const updatedOrder = await order.save();
        res.json(updatedOrder);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── UPDATE ORDER TO DELIVERED ────────────────────────────
// PUT /api/orders/:id/deliver  (admin only)
const updateOrderToDelivered = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        order.isDelivered = true;
        order.deliveredAt = Date.now();
        order.status = 'delivered';

        const updatedOrder = await order.save();
        res.json(updatedOrder);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── GET ALL ORDERS ───────────────────────────────────────
// GET /api/orders  (admin only)
const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find()
            .populate('user', 'name email')
            .sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── CANCEL ORDER ─────────────────────────────────────────
// PUT /api/orders/:id/cancel
const cancelOrder = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        // Only pending or processing orders can be cancelled
        if (['shipped', 'delivered'].includes(order.status)) {
            return res.status(400).json({
                message: 'Cannot cancel an order that has been shipped or delivered',
            });
        }

        // Restore stock for each item
        for (const item of order.orderItems) {
            await Product.findByIdAndUpdate(item.product, {
                $inc: { stock: item.qty },  // add back the stock
            });
        }

        order.status = 'cancelled';
        const updatedOrder = await order.save();
        res.json(updatedOrder);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
// ─── GET STATS ────────────────────────────────────────────
// GET /api/orders/stats  (admin only)
const getOrderStats = async (req, res) => {
    try {
        const User = require('../models/User');
        const Product = require('../models/Product');

        const totalOrders = await Order.countDocuments();
        const totalRevenue = await Order.aggregate([
            { $match: { isPaid: true } },
            { $group: { _id: null, total: { $sum: '$totalPrice' } } },
        ]);
        const totalUsers = await User.countDocuments();
        const totalProducts = await Product.countDocuments();

        // Last 7 days orders
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const recentOrders = await Order.find({ createdAt: { $gte: sevenDaysAgo } })
            .populate('user', 'name email')
            .sort({ createdAt: -1 })
            .limit(5);

        // Orders by status
        const ordersByStatus = await Order.aggregate([
            { $group: { _id: '$status', count: { $sum: 1 } } },
        ]);

        res.json({
            totalOrders,
            totalRevenue: totalRevenue[0]?.total || 0,
            totalUsers,
            totalProducts,
            recentOrders,
            ordersByStatus,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── UPDATE ORDER STATUS ──────────────────────────────────
// PUT /api/orders/:id/status  (admin only)
const updateOrderStatus = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }
        order.status = req.body.status;
        const updatedOrder = await order.save();
        res.json(updatedOrder);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createOrder,
    getMyOrders,
    getOrderById,
    updateOrderToPaid,
    updateOrderToDelivered,
    getAllOrders,
    cancelOrder,
    getOrderStats,
    updateOrderStatus,
};