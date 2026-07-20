const Product = require('../models/Product');
const Category = require('../models/Category');

// ─── GET ALL PRODUCTS ─────────────────────────────────────
// GET /api/products
// Supports: search, filter by category, filter by price, pagination
const getProducts = async (req, res) => {
    try {
        const pageSize = 10; // products per page
        const page = Number(req.query.page) || 1; // current page number

        // Build filter object based on query parameters
        const filter = {};

        // Search by name
        if (req.query.search) {
            filter.name = {
                $regex: req.query.search,  // MongoDB regex search
                $options: 'i',             // case insensitive
            };
        }

        // Filter by category
        if (req.query.category) {
            filter.category = req.query.category;
        }

        // Filter by price range
        if (req.query.minPrice || req.query.maxPrice) {
            filter.price = {};
            if (req.query.minPrice) filter.price.$gte = Number(req.query.minPrice);
            if (req.query.maxPrice) filter.price.$lte = Number(req.query.maxPrice);
        }

        // Count total matching products (for pagination)
        const total = await Product.countDocuments(filter);

        // Fetch products with filters, pagination, and populate category
        const products = await Product.find(filter)
            .populate('category', 'name slug')   // replace category ID with name and slug
            .limit(pageSize)
            .skip(pageSize * (page - 1))         // skip products from previous pages
            .sort({ createdAt: -1 });            // newest first

        res.json({
            products,
            page,
            pages: Math.ceil(total / pageSize),  // total number of pages
            total,
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── GET SINGLE PRODUCT ───────────────────────────────────
// GET /api/products/:id
const getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id)
            .populate('category', 'name slug')
            .populate('reviews.user', 'name avatar');  // populate reviewer details

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        res.json(product);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── CREATE PRODUCT ───────────────────────────────────────
// POST /api/products  (admin only)
const createProduct = async (req, res) => {
    try {
        const {
            name, description, price, discountPrice,
            category, brand, stock, isFeatured, images
        } = req.body;

        // Check if category exists
        const categoryExists = await Category.findById(category);
        if (!categoryExists) {
            return res.status(404).json({ message: 'Category not found' });
        }

        const product = await Product.create({
            name,
            description,
            price,
            discountPrice: discountPrice || 0,
            category,
            brand,
            stock,
            isFeatured: isFeatured || false,
            images: images || [],
        });

        res.status(201).json(product);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── UPDATE PRODUCT ───────────────────────────────────────
// PUT /api/products/:id  (admin only)
const updateProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        // Update only the fields that were sent
        const {
            name, description, price, discountPrice,
            category, brand, stock, isFeatured, images
        } = req.body;

        product.name = name || product.name;
        product.description = description || product.description;
        product.price = price || product.price;
        product.discountPrice = discountPrice ?? product.discountPrice;
        product.category = category || product.category;
        product.brand = brand || product.brand;
        product.stock = stock ?? product.stock;
        product.isFeatured = isFeatured ?? product.isFeatured;
        product.images = images || product.images;

        const updatedProduct = await product.save();
        res.json(updatedProduct);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── DELETE PRODUCT ───────────────────────────────────────
// DELETE /api/products/:id  (admin only)
const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        await product.deleteOne();
        res.json({ message: 'Product deleted successfully' });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── ADD REVIEW ───────────────────────────────────────────
// POST /api/products/:id/reviews  (logged in users only)
const addReview = async (req, res) => {
    try {
        const { rating, comment } = req.body;
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        // Check if user already reviewed this product
        const alreadyReviewed = product.reviews.find(
            (r) => r.user.toString() === req.user._id.toString()
        );
        if (alreadyReviewed) {
            return res.status(400).json({ message: 'You already reviewed this product' });
        }

        // Add the new review
        const review = {
            user: req.user._id,
            name: req.user.name,
            rating: Number(rating),
            comment,
        };
        product.reviews.push(review);

        // Recalculate average rating
        product.numReviews = product.reviews.length;
        product.rating =
            product.reviews.reduce((acc, r) => acc + r.rating, 0) /
            product.reviews.length;

        await product.save();
        res.status(201).json({ message: 'Review added successfully' });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── GET FEATURED PRODUCTS ────────────────────────────────
// GET /api/products/featured
const getFeaturedProducts = async (req, res) => {
    try {
        const products = await Product.find({ isFeatured: true })
            .populate('category', 'name slug')
            .limit(8);
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
    addReview,
    getFeaturedProducts,
};