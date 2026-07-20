const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Category name is required'],
            unique: true,
            trim: true,
        },
        description: {
            type: String,
            default: '',
        },
        image: {
            type: String,
            default: '',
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

// Auto-generate slug from name before saving
// Slug is a URL-friendly version of the name
// "Mobile Phones" becomes "mobile-phones"
// This is used in URLs like /category/mobile-phones
categorySchema.pre('save', function () {
    this.slug = this.name.toLowerCase().replace(/ /g, '-');
});

const Category = mongoose.model('Category', categorySchema);

module.exports = Category;