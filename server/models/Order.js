const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    customerName: String,
    email: String,
    shippingAddress: String,
    items: [],
    totalAmount: Number,
    paymentMethod: String,
    status: { type: String, default: 'Completed' }
}, { timestamps: true, strict: false });

module.exports = mongoose.model('OrderV2', OrderSchema);
