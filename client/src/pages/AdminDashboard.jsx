import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaChartBar, FaTicketAlt, FaShoppingBag, FaUsers, FaArrowLeft, FaDownload, FaFilter } from 'react-icons/fa';
import axios from 'axios';
import './AdminDashboard.css';

const AdminDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('All');

    useEffect(() => {
        if (!user || user.role !== 'admin') {
            navigate('/admin/login');
            return;
        }

        const fetchOrders = async () => {
            try {
                const res = await axios.get('http://127.0.0.1:5000/api/admin/orders');
                setOrders(res.data.data);
            } catch (err) {
                console.error('Failed to fetch orders:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, [user, navigate]);

    const filteredOrders = filter === 'All' 
        ? orders 
        : orders.filter(o => o.items.some(i => i.type === filter.toLowerCase()));

    if (loading) return <div className="admin-loading">Loading Management Hub...</div>;

    return (
        <div className="admin-dashboard">
            <header className="admin-header">
                <div className="container admin-header-inner">
                    <button className="back-btn" onClick={() => navigate('/')}><FaArrowLeft /> Exit to Site</button>
                    <h1>ADMIN <span>DASHBOARD</span></h1>
                    <div className="admin-user-info">
                        <span className="badge-admin">Verified Staff</span>
                        <p>{user.name}</p>
                    </div>
                </div>
            </header>

            <main className="container admin-main">
                {/* Stats Summary */}
                <div className="stats-grid">
                    <div className="stat-card">
                        <div className="stat-icon"><FaTicketAlt /></div>
                        <div className="stat-data">
                            <h3>{orders.reduce((sum, o) => sum + o.items.filter(i => i.type === 'ticket').length, 0)}</h3>
                            <p>Match Tickets Sold</p>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon"><FaShoppingBag /></div>
                        <div className="stat-data">
                            <h3>{orders.reduce((sum, o) => sum + o.items.filter(i => i.type !== 'ticket').length, 0)}</h3>
                            <p>Merchandise Orders</p>
                        </div>
                    </div>
                    <div className="stat-card gold">
                        <div className="stat-icon">£</div>
                        <div className="stat-data">
                            <h3>£{orders.reduce((sum, o) => sum + o.totalAmount, 0).toLocaleString()}</h3>
                            <p>Total Revenue</p>
                        </div>
                    </div>
                </div>

                {/* Orders Section */}
                <div className="orders-section">
                    <div className="section-header">
                        <h2>All Booking Details</h2>
                        <div className="filter-group">
                            <FaFilter />
                            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                                <option>All</option>
                                <option>Ticket</option>
                                <option>Merchandise</option>
                            </select>
                            <button className="btn-export"><FaDownload /> Export CSV</button>
                        </div>
                    </div>

                    <div className="orders-table-wrapper">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Customer</th>
                                    <th>Item Details</th>
                                    <th>Type</th>
                                    <th>Amount</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredOrders.map(order => (
                                    <tr key={order._id}>
                                        <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                                        <td>
                                            <div className="td-user">
                                                <strong>{order.email}</strong>
                                                <span>ID: {order._id.slice(-6)}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="td-items">
                                                {order.items.map((item, idx) => (
                                                    <div key={idx} className="order-item-inline">
                                                        {item.name} {item.size ? `(${item.size})` : ''} {item.seat ? `[Seat ${item.seat}]` : ''}
                                                    </div>
                                                ))}
                                            </div>
                                        </td>
                                        <td>
                                            <span className={`badge-type ${order.items[0]?.type}`}>
                                                {order.items[0]?.type || 'order'}
                                            </span>
                                        </td>
                                        <td className="amount-col">£{order.totalAmount.toFixed(2)}</td>
                                        <td><span className="badge-status">Paid</span></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default AdminDashboard;
