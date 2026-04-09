const mongoose = require('mongoose');
const Match = require('./models/Match');
const Product = require('./models/Product');
const Tour = require('./models/Tour');
const dotenv = require('dotenv');
dotenv.config();

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb+srv://rabahkg:rabahkg@cluster0.oap1h.mongodb.net/ggmu?retryWrites=true&w=majority');
        console.log('✅ Connected to MongoDB for seeding...');

        // Clear existing (Optional: Uncomment if you want a clean start)
        // await Match.deleteMany();
        // await Product.deleteMany();
        // await Tour.deleteMany();

        // 1. Seed Match
        const match = await Match.create({
            opponent: 'Liverpool FC',
            date: new Date('2026-04-20'),
            time: '14:30',
            competition: 'Premier League',
            sections: [
                { stand: 'Sir Alex Ferguson Stand', capacity: 26000, sold: 25800, price: 95, status: 'Limited' },
                { stand: 'Stretford End', capacity: 14200, sold: 14200, price: 75, status: 'Sold Out' },
                { stand: 'Sir Bobby Charlton Stand', capacity: 13000, sold: 11000, price: 110, status: 'Available' }
            ],
            status: 'Upcoming'
        });

        // 2. Seed Product
        await Product.create({
            name: 'United Home Shirt 24/25',
            description: 'The official home kit of Manchester United.',
            price: 80,
            category: 'Kit',
            sizes: ['S', 'M', 'L', 'XL', 'XXL'],
            customizable: true,
            stock: 140,
            isFeatured: true
        });

        await Product.create({
            name: 'MUFC Training Top',
            description: 'Red training top worn by the first team.',
            price: 55.99,
            category: 'Training',
            sizes: ['M', 'L', 'XL'],
            stock: 45
        });

        // 3. Seed Tour
        await Tour.create({
            date: new Date('2026-04-10'),
            slots: [
                { time: '10:00 AM', capacity: 25, booked: 18 },
                { time: '02:00 PM', capacity: 25, booked: 25 }
            ]
        });

        console.log('🏆 SEEDING COMPLETE: Matches, Products, and Tours are now live.');
        process.exit();
    } catch (err) {
        console.error('❌ SEED ERROR:', err);
        process.exit(1);
    }
};

seedData();
