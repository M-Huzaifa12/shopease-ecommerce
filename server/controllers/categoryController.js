const Category = require('../models/Category');
const Product = require('../models/Product');

// ─── GET ALL CATEGORIES ────────────────────────────────────
// GET /api/categories
const getCategories = async (req, res) => {
    try {
        const categories = await Category.find().sort({ name: 1 });
        res.json(categories);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── GET SINGLE CATEGORY ───────────────────────────────────
// GET /api/categories/:id
const getCategoryById = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);
        if (!category) {
            return res.status(404).json({ message: 'Category not found' });
        }
        res.json(category);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── CREATE CATEGORY ───────────────────────────────────────
// POST /api/categories  (admin only)
const createCategory = async (req, res) => {
    try {
        const { name, description, image } = req.body;

        if (!name) {
            return res.status(400).json({ message: 'Category name is required' });
        }

        const categoryExists = await Category.findOne({ name });
        if (categoryExists) {
            return res.status(400).json({ message: 'Category already exists' });
        }

        const category = await Category.create({ name, description, image });
        res.status(201).json(category);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── UPDATE CATEGORY ────────────────────────────────────────
// PUT /api/categories/:id  (admin only)
const updateCategory = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);
        if (!category) {
            return res.status(404).json({ message: 'Category not found' });
        }

        const { name, description, image } = req.body;

        category.name = name || category.name;
        category.description = description ?? category.description;
        category.image = image ?? category.image;

        const updatedCategory = await category.save();
        res.json(updatedCategory);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── DELETE CATEGORY ────────────────────────────────────────
// DELETE /api/categories/:id  (admin only)
const deleteCategory = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);
        if (!category) {
            return res.status(404).json({ message: 'Category not found' });
        }

        // Prevent deleting a category that still has products
        const productCount = await Product.countDocuments({ category: req.params.id });
        if (productCount > 0) {
            return res.status(400).json({
                message: `Cannot delete category — ${productCount} product(s) still belong to it`,
            });
        }

        await category.deleteOne();
        res.json({ message: 'Category deleted successfully' });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getCategories,
    getCategoryById,
    createCategory,
    updateCategory,
    deleteCategory,
};