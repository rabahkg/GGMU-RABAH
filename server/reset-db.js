const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Order = require('./models/Order');

dotenv.config();

const resetData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Connected to MongoDB for Reset');

        // Delete all users
        const userDelete = await User.deleteMany({});
        console.log(`🗑️ Deleted ${userDelete.deletedCount} Users`);

        // Delete all orders (optional, but good for a full reset)
        const orderDelete = await Order.deleteMany({});
        console.log(`🗑️ Deleted ${orderDelete.deletedCount} Orders`);

        console.log('✨ Database Cleared Successfully!');
        process.exit();
    } catch (error) {
        console.error('❌ Reset Failed:', error);
        process.exit(1);
    }
};

resetData();
