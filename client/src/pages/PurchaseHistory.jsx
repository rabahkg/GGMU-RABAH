import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { FaBoxOpen, FaTicketAlt, FaWalking, FaShoppingBag, FaHistory, FaCheckCircle, FaChevronRight, FaRegCalendarAlt, FaCreditCard, FaReceipt, FaTrash } from 'react-icons/fa';
import axios from 'axios';
import './PurchaseHistory.css';

const PurchaseHistory = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (user) {
      axios.get(`/api/orders/user/${user.id}`)
        .then(res => {
          setOrders(res.data);
          setLoading(false);
        })
        .catch(err => {
          console.error(err);
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, [user]);

  const handleDeleteOrder = async (orderId) => {
    if (!window.confirm('Are you sure you want to delete this order from your history?')) return;
    
    try {
      const host = window.location.hostname;
      await axios.delete(`http://${host}:5000/api/admin/orders/${orderId}`);
      setOrders(orders.filter(o => o._id !== orderId));
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Failed to delete order. Please try again.");
    }
  };

  const getIcon = (type) => {
    switch(type) {
      case 'ticket': return <FaTicketAlt />;
      case 'tour': return <FaWalking />;
      default: return <FaShoppingBag />;
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } }
  };

  if (loading) {
     return (
       <div className="history-page loading-state">
         <motion.div 
           initial={{ opacity: 0 }}
           animate={{ opacity: 1 }}
           className="loader-content"
         >
           <div className="crest-spinner"></div>
           <p>Retrieving your legacy...</p>
         </motion.div>
       </div>
     );
  }

  return (
    <div className="history-page">
      <div className="page-hero history-hero">
        <div className="page-hero-overlay"></div>
        <div className="page-hero-content container">
          <motion.span 
            className="label"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            MEMBER ACTIVITY
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            PURCHASE <span>HISTORY</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            Access your tickets, tours, and merchandise orders in one place.
          </motion.p>
        </div>
      </div>

      <div className="container history-main">
        {!user ? (
          <motion.div className="empty-state" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
             <FaHistory className="empty-icon" />
             <h2>SIGN IN TO VIEW HISTORY</h2>
             <p>Your official records are secured behind your member login.</p>
             <button className="btn-premium mt-10" onClick={() => window.location.href = '/login'}>
               <span>SIGN IN NOW</span>
             </button>
          </motion.div>
        ) : orders.length === 0 ? (
          <motion.div className="empty-state" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <FaBoxOpen className="empty-icon" />
            <h2>NO ORDERS YET</h2>
            <p>You haven't made any purchases yet. Explore the store or tickets to get started.</p>
            <button className="btn-premium mt-10" onClick={() => window.location.href = '/tickets'}>
               <span>BOOK TICKETS</span>
             </button>
          </motion.div>
        ) : (
          <motion.div 
            className="orders-list"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {orders.map(order => (
              <motion.div key={order._id} className="order-card-premium" variants={itemVariants}>
                <div className="order-card-header">
                  <div className="order-meta-top">
                    <span className="order-tag">ORDER RECEIVED</span>
                    <div className="order-id-p">
                      <FaReceipt /> <span>ORD-{order._id.toString().slice(-6).toUpperCase()}</span>
                    </div>
                  </div>
                  <div className="order-status-group">
                    <span className={`status-dot ${order.status.toLowerCase()}`}></span>
                    <span className="status-text">{order.status}</span>
                  </div>
                </div>

                <div className="order-card-body">
                  <div className="order-items-scroll">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="order-item-p">
                        <div className="item-visual">
                          {getIcon(item.type)}
                        </div>
                        <div className="item-info-p">
                          <h4>{item.name}</h4>
                          <div className="item-specs">
                            <span>{item.type.toUpperCase()}</span>
                            {item.seat && <span className="spec-dot">• SEAT {item.seat}</span>}
                            {item.size && <span className="spec-dot">• SIZE {item.size}</span>}
                          </div>
                        </div>
                        <div className="item-price-p">£{item.price.toFixed(2)}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="order-card-footer">
                   <div className="footer-left">
                      <div className="f-meta-item">
                        <FaRegCalendarAlt />
                        <span>{new Date(order.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                      </div>
                      <div className="f-meta-item">
                        <FaCreditCard />
                        <span>{order.paymentMethod}</span>
                      </div>
                   </div>
                   <div className="footer-right">
                       <div className="total-block">
                         <span className="total-label">TOTAL PAID</span>
                         <h3 className="total-value">£{order.totalAmount.toFixed(2)}</h3>
                       </div>
                       <button 
                         className="remove-order-action" 
                         onClick={() => handleDeleteOrder(order._id)}
                       >
                         <FaTrash /> <span>REMOVE RECORD</span>
                       </button>
                    </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default PurchaseHistory;
