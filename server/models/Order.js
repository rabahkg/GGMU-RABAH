const mongoose = require('mongoose');

// NUCLEAR FIX: We use a fresh model name 'OrderVFinal' to force Mongoose 
// to ignore cached 'ObjectId' validation for the 'user' field.
const OrderSchema = new mongoose.Schema({
    user: mongoose.Schema.Types.Mixed, // Accept anything (Strings, ObjectIds, Admin Bypass)
    customerName: String,
    email: String,
    shippingAddress: String,
    items: [],
    totalAmount: Number,
    paymentMethod: String,
    status: { type: String, default: 'Completed' }
}, { timestamps: true, strict: false });

// Using 'OrderVFinal' so Mongoose definitely sees the Mixed type
module.exports = mongoose.model('OrderVFinal', OrderSchema);
