const mongoose = require('mongoose');

const TourSchema = new mongoose.Schema({
    date: { type: Date, required: true },
    slots: [
        {
            time: { type: String, required: true }, // e.g., '10:00 AM'
            capacity: { type: Number, default: 20 },
            booked: { type: Number, default: 0 }
        }
    ]
}, { timestamps: true });

module.exports = mongoose.model('Tour', TourSchema);
