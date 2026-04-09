import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
    FaChartBar, FaTicketAlt, FaShoppingBag, FaWalking, FaUsers, 
    FaArrowLeft, FaDownload, FaFilter, FaPlus, FaCheckCircle, 
    FaExclamationTriangle, FaServer, FaCogs, FaTrash 
} from 'react-icons/fa';
import axios from 'axios';
import './AdminDashboard.css';

const API_URL = `http://${window.location.hostname}:5000/api`;

const AdminDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    
    // UI State
    const [activeTab, setActiveTab] = useState('Overview');
    const [loading, setLoading] = useState(true);
    
    // Data State
    const [orders, setOrders] = useState([]);
    const [matches, setMatches] = useState([]);
    const [products, setProducts] = useState([]);
    const [tours, setTours] = useState([]);
    const [liveMetrics, setLiveMetrics] = useState(null);

    // Form States
    const [showMatchForm, setShowMatchForm] = useState(false);
    const [matchForm, setMatchForm] = useState({ opponent: '', date: '', time: '', price: 50 });
    
    const [showProdForm, setShowProdForm] = useState(false);
    const [prodForm, setProdForm] = useState({ name: '', price: 60, category: 'Kit', stock: 100 });

    const [showTourForm, setShowTourForm] = useState(false);
    const [tourForm, setTourForm] = useState({ date: '', time: '10:00 AM', capacity: 25 });

    useEffect(() => {
        if (!user || user.role !== 'admin') {
            navigate('/admin/login');
            return;
        }

        const fetchAllData = async () => {
            try {
                const [ordRes, matchRes, prodRes, tourRes] = await Promise.all([
                    axios.get(`${API_URL}/admin/orders`),
                    axios.get(`${API_URL}/admin/matches`),
                    axios.get(`${API_URL}/admin/products`),
                    axios.get(`${API_URL}/admin/tours`)
                ]);
                
                setOrders(ordRes.data.data || []);
                setMatches(matchRes.data.data || []);
                setProducts(prodRes.data.data || []);
                setTours(tourRes.data.data || []);
            } catch (err) {
                console.error('Core data sync failed:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchAllData();

        const monitorInterval = setInterval(async () => {
            try {
                const res = await axios.get(`${API_URL}/admin/live-monitor`);
                setLiveMetrics(res.data.metrics);
            } catch (e) {}
        }, 3000);

        return () => clearInterval(monitorInterval);
    }, [user, navigate]);

    // Handlers
    const handleAddMatch = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post(`${API_URL}/admin/matches`, {
                ...matchForm,
                sections: [
                    { stand: 'Stretford End', capacity: 15000, price: matchForm.price, sold: 0, status: 'Available' },
                    { stand: 'Sir Alex Ferguson Stand', capacity: 26000, price: matchForm.price + 20, sold: 0, status: 'Available' }
                ]
            });
            setMatches([...matches, res.data.data]);
            setShowMatchForm(false);
        } catch (err) { alert('Match creation failed'); }
    };

    const handleAddProduct = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post(`${API_URL}/admin/products`, prodForm);
            setProducts([res.data.data, ...products]);
            setShowProdForm(false);
        } catch (err) { alert('Product creation failed'); }
    };

    const handleAddTour = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post(`${API_URL}/admin/tours`, {
                date: tourForm.date,
                slots: [{ time: tourForm.time, capacity: tourForm.capacity, booked: 0 }]
            });
            setTours([res.data.data, ...tours]);
            setShowTourForm(false);
        } catch (err) { alert('Tour creation failed'); }
    };

    const handleDeleteOrder = async (id) => {
        if (!window.confirm('Are you sure you want to remove this record?')) return;
        try {
            await axios.delete(`${API_URL}/admin/orders/${id}`);
            setOrders(orders.filter(o => o._id !== id));
        } catch (e) { alert('Delete failed'); }
    };

    if (loading) return <div className="admin-loading"><span>MUFC</span> SYSTEM SYNC...</div>;

    const renderOverview = () => (
        <div className="overview-grid animate-fade-in">
            {liveMetrics && (
                <div className="rush-monitor-card col-span-full">
                    <div className="rush-hdr">
                        <div className="live-indicator"><span className="pulse"></span> LIVE RUSH MONITOR</div>
                        <h3>Target: {liveMetrics.targetMatch}</h3>
                    </div>
                    <div className="rush-stats">
                        <div className="r-stat"><span>Active Users</span><strong>{liveMetrics.activeUsers.toLocaleString()}</strong></div>
                        <div className="r-stat"><span>Depletion</span><strong>{liveMetrics.ticketDepletionRate} seats/s</strong></div>
                        <div className="r-stat"><span>Server Load</span><strong style={{color: '#22c55e'}}>{liveMetrics.serverLoad}</strong></div>
                    </div>
                </div>
            )}
            <div className="stats-card-luxe">
                <FaChartBar className="icon" />
                <div className="data"><h3>£{orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0).toLocaleString()}</h3><p>Total Revenue</p></div>
            </div>
            <div className="stats-card-luxe red">
                <FaTicketAlt className="icon" />
                <div className="data"><h3>{matches.reduce((sum, m) => sum + m.sections.reduce((s, sec) => s + sec.sold, 0), 0)}</h3><p>Tickets Issued</p></div>
            </div>
            <div className="stats-card-luxe gold">
                <FaShoppingBag className="icon" />
                <div className="data"><h3>{products.length}</h3><p>Active Products</p></div>
            </div>
        </div>
    );

    const renderMatchManager = () => (
        <div className="module-container animate-slide-up">
            <div className="module-hdr">
                <h2>Old Trafford Fixture Control</h2>
                <button className="btn-add" onClick={() => setShowMatchForm(!showMatchForm)}>{showMatchForm ? 'Cancel' : <><FaPlus /> Add Match</>}</button>
            </div>
            {showMatchForm && (
                <form className="admin-inline-form animate-fade-in" onSubmit={handleAddMatch}>
                    <input type="text" placeholder="Opponent" value={matchForm.opponent} onChange={e => setMatchForm({...matchForm, opponent: e.target.value})} required />
                    <input type="date" value={matchForm.date} onChange={e => setMatchForm({...matchForm, date: e.target.value})} required />
                    <input type="time" value={matchForm.time} onChange={e => setMatchForm({...matchForm, time: e.target.value})} required />
                    <input type="number" placeholder="Base Price" value={matchForm.price} onChange={e => setMatchForm({...matchForm, price: Number(e.target.value)})} required />
                    <button type="submit" className="btn-submit-luxe">DEPLOY FIXTURE</button>
                </form>
            )}
            <table className="luxe-table">
                <thead><tr><th>Opponent</th><th>Date/Time</th><th>Status</th><th>Inventory</th><th>Actions</th></tr></thead>
                <tbody>
                    {matches.map(m => (
                        <tr key={m._id}>
                            <td><strong>{m.opponent}</strong></td>
                            <td>{new Date(m.date).toLocaleDateString()} / {m.time}</td>
                            <td><div className="stand-pills">{m.sections.map((s, i) => (<span key={i} className={`s-pill ${s.status.toLowerCase().replace(' ', '-')}`}>{s.stand.split(' ')[0]}: {s.status}</span>))}</div></td>
                            <td>{m.sections.reduce((acc, s) => acc + s.sold, 0)} / {m.sections.reduce((acc, s) => acc + s.capacity, 0)}</td>
                            <td><button className="btn-edit">Manage</button></td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );

    const renderProductManager = () => (
        <div className="module-container animate-slide-up">
            <div className="module-hdr">
                <h2>Megastore Inventory</h2>
                <button className="btn-add" onClick={() => setShowProdForm(!showProdForm)}>{showProdForm ? 'Cancel' : <><FaPlus /> Add Product</>}</button>
            </div>
            {showProdForm && (
                <form className="admin-inline-form animate-fade-in" onSubmit={handleAddProduct}>
                    <input type="text" placeholder="Product Name" value={prodForm.name} onChange={e => setProdForm({...prodForm, name: e.target.value})} required />
                    <select value={prodForm.category} onChange={e => setProdForm({...prodForm, category: e.target.value})}>
                        <option value="Kit">Kit</option><option value="Training">Training</option><option value="Souvenirs">Souvenirs</option>
                    </select>
                    <input type="number" placeholder="Price" value={prodForm.price} onChange={e => setProdForm({...prodForm, price: Number(e.target.value)})} required />
                    <input type="number" placeholder="Stock" value={prodForm.stock} onChange={e => setProdForm({...prodForm, stock: Number(e.target.value)})} required />
                    <button type="submit" className="btn-submit-luxe">UPDATE STORE</button>
                </form>
            )}
            <div className="product-grid-luxe">
                {products.map(p => (
                    <div key={p._id} className="p-card-admin">
                        <div className="p-img-placeholder">{p.name[0]}</div>
                        <div className="p-admin-info">
                            <h4>{p.name}</h4>
                            <div className="p-stock-line"><div className="p-stock-bar"><div className="fill" style={{width: `${(p.stock/200)*100}%`}}></div></div><span>{p.stock} units</span></div>
                            <div className="p-price-admin">£{(p.price || 0).toFixed(2)}</div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );

    const renderTourManager = () => (
        <div className="module-container animate-slide-up">
            <div className="module-hdr">
                <h2>Museum & Tour Calendar</h2>
                <button className="btn-add" onClick={() => setShowTourForm(!showTourForm)}>{showTourForm ? 'Cancel' : <><FaPlus /> Add Slot</>}</button>
            </div>
            {showTourForm && (
                <form className="admin-inline-form animate-fade-in" onSubmit={handleAddTour}>
                    <input type="date" value={tourForm.date} onChange={e => setTourForm({...tourForm, date: e.target.value})} required />
                    <input type="text" placeholder="Time (e.g. 10:00 AM)" value={tourForm.time} onChange={e => setTourForm({...tourForm, time: e.target.value})} required />
                    <input type="number" placeholder="Capacity" value={tourForm.capacity} onChange={e => setTourForm({...tourForm, capacity: Number(e.target.value)})} required />
                    <button type="submit" className="btn-submit-luxe">ADD SLOT</button>
                </form>
            )}
            <div className="tour-calendar-grid">
                {tours.map(t => (
                    <div key={t._id} className="tour-day-card">
                        <div className="t-date">{new Date(t.date).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}</div>
                        <div className="t-slots">{t.slots.map((s, i) => (<div key={i} className="t-slot-item"><span>{s.time}</span><strong>{s.booked}/{s.capacity}</strong></div>))}</div>
                    </div>
                ))}
            </div>
        </div>
    );

    return (
        <div className="admin-layout">
            <aside className="admin-sidebar">
                <div className="sidebar-brand"><img src="https://upload.wikimedia.org/wikipedia/en/7/7a/Manchester_United_FC_crest.svg" alt="MUFC" /><h2>UNITED <span>ADMIN</span></h2></div>
                <nav className="sidebar-nav">
                    <button className={activeTab === 'Overview' ? 'active' : ''} onClick={() => setActiveTab('Overview')}><FaChartBar /> Dashboard</button>
                    <button className={activeTab === 'Matches' ? 'active' : ''} onClick={() => setActiveTab('Matches')}><FaTicketAlt /> Match Tickets</button>
                    <button className={activeTab === 'Products' ? 'active' : ''} onClick={() => setActiveTab('Products')}><FaShoppingBag /> Megastore</button>
                    <button className={activeTab === 'Tours' ? 'active' : ''} onClick={() => setActiveTab('Tours')}><FaWalking /> Museum Tours</button>
                    <button className={activeTab === 'Orders' ? 'active' : ''} onClick={() => setActiveTab('Orders')}><FaDownload /> Records {orders.length > 0 && <span className="nav-notif">{orders.length}</span>}</button>
                </nav>
                <div className="sidebar-footer"><button className="exit-btn" onClick={() => navigate('/')}><FaArrowLeft /> Exit</button></div>
            </aside>
            <main className="admin-view">
                <header className="view-header"><div className="header-meta"><h1>{activeTab.toUpperCase()}</h1><p>Auth: {user.name} ({user.id.slice(-4)})</p></div><div className="header-actions"><span className="badge-server"><FaServer /> Gateway: Online</span></div></header>
                <div className="view-content">
                    {activeTab === 'Overview' && renderOverview()}
                    {activeTab === 'Matches' && renderMatchManager()}
                    {activeTab === 'Products' && renderProductManager()}
                    {activeTab === 'Tours' && renderTourManager()}
                    {activeTab === 'Orders' && (
                        <div className="module-container">
                             <div className="module-hdr"><h2>Transaction History</h2></div>
                             <table className="luxe-table">
                                <thead><tr><th>ID</th><th>Customer</th><th>Amount</th><th>Status</th><th>Action</th></tr></thead>
                                <tbody>{orders.map(o => (<tr key={o._id}><td>{o._id.slice(-6)}</td><td>{o.customerName || o.email}</td><td>£{(o.totalAmount || 0).toFixed(2)}</td><td><span className="s-pill available">PAID</span></td><td><button className="btn-del-mini" onClick={() => handleDeleteOrder(o._id)}><FaTrash /></button></td></tr>))}</tbody>
                             </table>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default AdminDashboard;
