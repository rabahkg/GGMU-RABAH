const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const OrderVFinal = require('./models/Order');
const User = require('./models/User');
const Match = require('./models/Match');
const Product = require('./models/Product');
const Tour = require('./models/Tour');

// Load env vars
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to Database
connectDB();

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

// ─── TICKETS DATA ───────────────────────────────────────────────────────────
const tickets = [
  { id: 1, opponent: 'Arsenal FC', date: '2025-04-06', time: '16:30', competition: 'Premier League', stand: 'Sir Alex Ferguson Stand', category: 'Premium', price: 85, availability: 'Available', badge: '🔴' },
  { id: 2, opponent: 'Liverpool FC', date: '2025-04-13', time: '13:30', competition: 'Premier League', stand: 'Stretford End', category: 'Standard', price: 55, availability: 'Limited', badge: '🔴' },
  { id: 3, opponent: 'Chelsea FC', date: '2025-04-20', time: '15:00', competition: 'Premier League', stand: 'East Stand', category: 'Standard', price: 50, availability: 'Available', badge: '🔴' },
  { id: 4, opponent: 'Manchester City', date: '2025-04-27', time: '17:30', competition: 'Premier League', stand: 'North Stand', category: 'Premium', price: 95, availability: 'Sold Out', badge: '🔴' },
  { id: 5, opponent: 'Tottenham Hotspur', date: '2025-05-04', time: '15:00', competition: 'Premier League', stand: 'Sir Alex Ferguson Stand', category: 'Family', price: 40, availability: 'Available', badge: '🔴' },
  { id: 6, opponent: 'Newcastle United', date: '2025-05-11', time: '15:00', competition: 'Premier League', stand: 'Stretford End', category: 'Standard', price: 48, availability: 'Available', badge: '🔴' },
  { id: 7, opponent: 'Aston Villa', date: '2025-05-18', time: '16:00', competition: 'Premier League', stand: 'East Stand', category: 'Premium', price: 72, availability: 'Available', badge: '🔴' },
  { id: 8, opponent: 'West Ham United', date: '2025-05-25', time: '15:00', competition: 'Premier League', stand: 'North Stand', category: 'Standard', price: 45, availability: 'Limited', badge: '🔴' },
  { id: 9, opponent: 'Real Madrid', date: '2025-06-02', time: '20:00', competition: 'UEFA Champions League', stand: 'Sir Alex Ferguson Stand', category: 'Premium', price: 130, availability: 'Limited', badge: '🏆' },
  { id: 10, opponent: 'Bayern Munich', date: '2025-06-10', time: '20:00', competition: 'UEFA Champions League', stand: 'Stretford End', category: 'Premium', price: 125, availability: 'Available', badge: '🏆' },
];

// ─── MUSEUM / TROPHIES DATA ──────────────────────────────────────────────────
const trophies = [
  { id: 1, name: 'Premier League Title', count: 20, icon: '🏆', description: 'Record 20 Premier League titles, the most in English football history.', years: '1908, 1911, 1952, 1956, 1957, 1965, 1967, 1993, 1994, 1996, 1997, 1999, 2000, 2001, 2003, 2007, 2008, 2009, 2011, 2013' },
  { id: 2, name: 'UEFA Champions League', count: 3, icon: '⭐', description: 'Three European Cup triumphs — 1968, 1999, and 2008.', years: '1968, 1999, 2008' },
  { id: 3, name: 'FA Cup', count: 12, icon: '🥇', description: '12 FA Cup victories, showcasing domestic cup excellence.', years: '1909, 1948, 1963, 1977, 1983, 1985, 1990, 1994, 1996, 1999, 2004, 2016' },
  { id: 4, name: 'League Cup', count: 6, icon: '🏅', description: 'Six League Cup wins cementing United\'s dominance in cup competitions.', years: '1992, 2006, 2009, 2010, 2017, 2023' },
  { id: 5, name: 'UEFA Europa League', count: 1, icon: '🌟', description: 'Europa League glory under Jose Mourinho in 2017.', years: '2017' },
  { id: 6, name: 'FIFA Club World Cup', count: 1, icon: '🌍', description: 'World champions in 2008 after winning the Champions League.', years: '2008' },
];

const dressingRoomItems = [
  { id: 1, player: 'Marcus Rashford', number: 10, position: 'Forward', nationality: '🏴󠁧󠁢󠁥󠁮󠁧󠁿 England', locker: 'Locker 10' },
  { id: 2, player: 'Bruno Fernandes', number: 8, position: 'Midfielder', nationality: '🇵🇹 Portugal', locker: 'Locker 8' },
  { id: 3, player: 'Rasmus Højlund', number: 11, position: 'Forward', nationality: '🇩🇰 Denmark', locker: 'Locker 11' },
  { id: 4, player: 'Kobbie Mainoo', number: 37, position: 'Midfielder', nationality: '🏴󠁧󠁢󠁥󠁮󠁧󠁿 England', locker: 'Locker 37' },
  { id: 5, player: 'André Onana', number: 24, position: 'Goalkeeper', nationality: '🇨🇲 Cameroon', locker: 'Locker 24' },
  { id: 6, player: 'Lisandro Martínez', number: 6, position: 'Defender', nationality: '🇦🇷 Argentina', locker: 'Locker 6' },
];

// ─── STORE DATA ──────────────────────────────────────────────────────────────
const products = [
  { id: 1, name: 'Home Jersey 2024/25', category: 'Jersey', price: 89.99, badge: 'New Season', description: 'Official Manchester United Home Jersey with Adidas technology.', color: '#dc2626', sizes: ['S', 'M', 'L', 'XL', 'XXL'] },
  { id: 2, name: 'Away Jersey 2024/25', category: 'Jersey', price: 89.99, badge: 'New', description: 'Official Away Jersey in classic away colours.', color: '#1e3a5f', sizes: ['S', 'M', 'L', 'XL'] },
  { id: 3, name: 'Third Jersey 2024/25', category: 'Jersey', price: 89.99, badge: 'Limited', description: 'Special edition third kit with unique design.', color: '#7c3aed', sizes: ['S', 'M', 'L', 'XL', 'XXL'] },
  { id: 4, name: 'Old Trafford Mug', category: 'Mug', price: 14.99, badge: 'Bestseller', description: 'Ceramic mug featuring the iconic Old Trafford stadium print.', color: '#dc2626', sizes: ['One Size'] },
  { id: 5, name: 'Travel Water Bottle', category: 'Waterbottle', price: 24.99, badge: 'Popular', description: 'Stainless steel insulated bottle with the MUFC crest.', color: '#991b1b', sizes: ['500ml', '750ml'] },
  { id: 6, name: 'Red Devils Cap', category: 'Accessories', price: 29.99, badge: 'New', description: 'Adjustable snapback cap with embroidered Manchester United badge.', color: '#dc2626', sizes: ['One Size'] },
  { id: 7, name: 'Training Kit Set', category: 'Training', price: 69.99, badge: 'Pro', description: 'Official training kit as worn by the first team squad.', color: '#374151', sizes: ['S', 'M', 'L', 'XL'] },
  { id: 8, name: 'Old Trafford Scarf', category: 'Accessories', price: 19.99, badge: 'Classic', description: 'Traditional red and white striped scarf. Glory glory Man United!', color: '#dc2626', sizes: ['One Size'] },
  { id: 9, name: 'Club Badge Pin Set', category: 'Accessories', price: 9.99, badge: 'Collectible', description: 'Set of 5 enamel pins featuring historic United badge designs.', color: '#fbbf24', sizes: ['One Size'] },
  { id: 10, name: 'Stadium Hoodie', category: 'Clothing', price: 54.99, badge: 'Bestseller', description: 'Premium fleece hoodie with Old Trafford graphic print.', color: '#1c1c1c', sizes: ['S', 'M', 'L', 'XL', 'XXL'] },
  { id: 11, name: 'MUFC Kids Jersey', category: 'Jersey', price: 59.99, badge: 'Kids', description: 'Junior home jersey for young Red Devils fans.', color: '#dc2626', sizes: ['3-4Y', '5-6Y', '7-8Y', '9-10Y', '11-12Y'] },
  { id: 12, name: 'Goalkeeper Jersey', category: 'Jersey', price: 79.99, badge: 'GK Edition', description: 'Official goalkeeper jersey as worn by the first team keeper.', color: '#059669', sizes: ['S', 'M', 'L', 'XL'] },
];

// ─── ROUTES ──────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);

app.get('/api/tickets', (req, res) => res.json(tickets));
app.get('/api/tickets/:id', (req, res) => {
  const ticket = tickets.find(t => t.id === parseInt(req.params.id));
  ticket ? res.json(ticket) : res.status(404).json({ error: 'Ticket not found' });
});

app.get('/api/museum/trophies', (req, res) => res.json(trophies));
app.get('/api/museum/dressing-room', (req, res) => res.json(dressingRoomItems));

app.get('/api/store/products', (req, res) => {
  const { category } = req.query;
  const result = category ? products.filter(p => p.category === category) : products;
  res.json(result);
});
app.get('/api/store/products/:id', (req, res) => {
  const product = products.find(p => p.id === parseInt(req.params.id));
  product ? res.json(product) : res.status(404).json({ error: 'Product not found' });
});

app.post('/api/checkout/secure', async (req, res) => {
  const { items, email, paymentDetails, userId, customerName, shippingAddress } = req.body;
  const sendEmail = require('./utils/email');
  
  try {
    console.log("PAYLOAD_DEBUG:", JSON.stringify(req.body, null, 2));

    if (!items || !items.length) {
      return res.status(400).json({ success: false, message: 'Cart is empty' });
    }

    const total = items.reduce((sum, item) => sum + (parseFloat(item.price) || 0), 0);
    
    // Create the order in MongoDB with minimal mapping (relies on strict: false in Order.js)
    const order = await OrderVFinal.create({
      user: userId || null,
      customerName: customerName || 'Fan',
      email: email || 'guest@mufc.com',
      shippingAddress: shippingAddress || 'Digital',
      items: items, // Save raw items
      totalAmount: total,
      paymentMethod: paymentDetails || 'UPI'
    });

    try {
      await sendEmail({
        email: email || 'guest@mufc.com',
        subject: `ORDER CONFIRMED #${order._id.toString().slice(-6).toUpperCase()}`,
        html: `<div style="background:#000;color:#fff;padding:20px;"><h1>SUCCESS</h1><p>Order ID: ${order._id}</p></div>`
      });
    } catch (e) { console.error("Receipt email failed but order saved") }

    res.json({ success: true, message: 'SUCCESS!', orderId: order._id });
  } catch (error) {
    console.error("CRITICAL_CHECKOUT_FAIL:", error);
    res.status(500).json({ success: false, message: `MUFC_SYSTEM_RETRY: ${error.message || 'Unknown Failure'}` });
  }
});

app.get('/api/orders/user/:userId', async (req, res) => {
  try {
    const orders = await OrderVFinal.find({ user: req.params.userId }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch orders' });
  }
});

app.get('/api/admin/orders', async (req, res) => {
  try {
    const orders = await OrderVFinal.find().sort({ createdAt: -1 });
    res.json({ success: true, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch all orders' });
  }
});

app.delete('/api/admin/orders/:id', async (req, res) => {
  try {
    await OrderVFinal.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Order deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete order' });
  }
});

app.get('/api/admin/analytics', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalOrders = await OrderVFinal.countDocuments();
    
    // Aggregation for Total Sales
    const salesData = await OrderVFinal.aggregate([
      { $group: { _id: null, totalSales: { $sum: "$totalAmount" } } }
    ]);
    const totalSales = salesData[0]?.totalSales || 0;

    // Aggregation for Monthly Sales (last 6 months)
    const monthlySales = await OrderV2.aggregate([
      {
        $group: {
          _id: { $month: "$createdAt" },
          count: { $sum: 1 },
          total: { $sum: "$totalAmount" }
        }
      },
      { $sort: { "_id": 1 } }
    ]);

    res.json({
      success: true,
      data: {
        totalUsers,
        totalOrders,
        totalSales,
        monthlySales
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch analytics' });
  }
});

// --- ADMIN: MATCH MANAGEMENT ---
app.post('/api/admin/matches', async (req, res) => {
  try {
    const match = await Match.create(req.body);
    res.json({ success: true, data: match });
  } catch (e) { res.status(500).json({ success: false, message: e.message }) }
});

app.get('/api/admin/matches', async (req, res) => {
  try {
    const matches = await Match.find().sort({ date: 1 });
    res.json({ success: true, data: matches });
  } catch (e) { res.status(500).json({ success: false, message: e.message }) }
});

// --- ADMIN: PRODUCT MANAGEMENT ---
app.post('/api/admin/products', async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.json({ success: true, data: product });
  } catch (e) { res.status(500).json({ success: false, message: e.message }) }
});

app.get('/api/admin/products', async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json({ success: true, data: products });
  } catch (e) { res.status(500).json({ success: false, message: e.message }) }
});

// --- ADMIN: TOUR MANAGEMENT ---
app.post('/api/admin/tours', async (req, res) => {
  try {
    const tour = await Tour.create(req.body);
    res.json({ success: true, data: tour });
  } catch (e) { res.status(500).json({ success: false, message: e.message }) }
});

app.get('/api/admin/tours', async (req, res) => {
  try {
    const tours = await Tour.find().sort({ date: 1 });
    res.json({ success: true, data: tours });
  } catch (e) { res.status(500).json({ success: false, message: e.message }) }
});

// --- LIVE RUSH MONITOR ---
app.get('/api/admin/live-monitor', (req, res) => {
  // Simulate distributed real-time metrics for ticket rush
  const metrics = {
    activeUsers: Math.floor(Math.random() * 500) + 1200, // High load
    ticketDepletionRate: (Math.random() * 5).toFixed(2), // seats per sec
    serverLoad: `${Math.floor(Math.random() * 20) + 40}%`,
    targetMatch: "Manchester City (Home - FA Cup)"
  };
  res.json({ success: true, metrics });
});

app.get('/api/health', (req, res) => res.json({ status: 'OK', message: 'MUFC API running' }));

app.listen(PORT, () => console.log(`🔴 MUFC Server running on port ${PORT}`));
