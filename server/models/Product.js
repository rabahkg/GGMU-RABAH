const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String },
    price: { type: Number, required: true },
    category: { type: String, enum: ['Kit', 'Training', 'Accessories', 'Souvenirs'], required: true },
    image: { type: String }, // URL or base64
    sizes: [{ type: String }], // ['S', 'M', 'L', 'XL', 'XXL']
    customizable: { type: Boolean, default: false }, // Player printing option
    stock: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Product', ProductSchema);
