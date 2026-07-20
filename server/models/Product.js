const mongoose = require('mongoose');

// Review schema — embedded directly inside Product
// Each product carries its own reviews array
const reviewSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'User',        // reference to the User model
        },
        name: {
            type: String,
            required: true,     // user's name at time of review
        },
        rating: {
            type: Number,
            required: true,
            min: 1,
            max: 5,
        },
        comment: {
            type: String,
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Product name is required'],
            trim: true,
        },
        description: {
            type: String,
            required: [true, 'Product description is required'],
        },
        price: {
            type: Number,
            required: [true, 'Product price is required'],
            min: [0, 'Price cannot be negative'],
        },
        discountPrice: {
            type: Number,
            default: 0,         // sale price, 0 means no discount
        },
        images: [
            {
                type: String,     // Cloudinary image URLs
            },
        ],
        category: {
            type: mongoose.Schema.Types.ObjectId,
            required: [true, 'Category is required'],
            ref: 'Category',    // reference to Category model
        },
        brand: {
            type: String,
            default: '',
        },
        stock: {
            type: Number,
            required: true,
            default: 0,
            min: [0, 'Stock cannot be negative'],
        },
        rating: {
            type: Number,
            default: 0,         // average rating, calculated from reviews
        },
        numReviews: {
            type: Number,
            default: 0,         // total number of reviews
        },
        reviews: [reviewSchema],  // array of review documents
        isFeatured: {
            type: Boolean,
            default: false,     // featured products shown on homepage
        },
        slug: {
            type: String,
            unique: true,
            lowercase: true,
        },
    },
    {
        timestamps: true,
    }
);

// Auto-generate slug from product name
productSchema.pre('save', function () {
    if (!this.isModified('name')) return;
    this.slug = this.name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]/g, '');
});

const Product = mongoose.model('Product', productSchema);

module.exports = Product;