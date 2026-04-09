const mongoose = require('mongoose');

const MatchSchema = new mongoose.Schema({
    opponent: { type: String, required: true },
    date: { type: Date, required: true },
    time: { type: String, required: true },
    competition: { type: String, default: 'Premier League' },
    sections: [
        {
            stand: { type: String, required: true }, // e.g., 'Stretford End'
            capacity: { type: Number, required: true },
            sold: { type: Number, default: 0 },
            price: { type: Number, required: true },
            status: { type: String, enum: ['Available', 'Limited', 'Sold Out'], default: 'Available' }
        }
    ],
    status: { type: String, enum: ['Upcoming', 'Live', 'Finished'], default: 'Upcoming' }
}, { timestamps: true });

module.exports = mongoose.model('Match', MatchSchema);
