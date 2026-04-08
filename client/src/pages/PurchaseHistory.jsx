import React, { useEffect, useState } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { FaBoxOpen, FaTicketAlt, FaWalking, FaShoppingBag, FaHistory, FaCheckCircle, FaChevronRight } from 'react-icons/fa';
import axios from 'axios';
import './PurchaseHistory.css';

const PurchaseHistory = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (user) {
      axios.get(`/orders/user/${user.id}`)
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

  const getIcon = (type) => {
    switch(type) {
      case 'ticket': return <FaTicketAlt />;
      case 'tour': return <FaWalking />;
      default: return <FaShoppingBag />;
    }
  };

  if (loading) {
     return <div className="history-page loading">Loading your history...</div>;
  }

  return (
    <div className="history-page">
      <div className="page-hero history-hero">
        <div className="history-hero-overlay"></div>
        <div className="page-hero-content container">
          <span className="label-badge"><FaHistory /> Official History</span>
          <h1>PURCHASE <span>ACTIVITY</span></h1>
          <p>Secure history of all your match tickets, tours, and club merchandise.</p>
        </div>
      </div>

      <div className="container history-container">
        {!user ? (
          <div className="login-prompt">
             <FaBoxOpen className="empty-icon" />
             <h2>Sign in to view history</h2>
             <p>Please login to see your official Manchester United purchase activity.</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="empty-history">
            <FaBoxOpen className="empty-icon" />
            <h2>No Activity Yet</h2>
            <p>Your orders will appear here once you complete a checkout.</p>
          </div>
        ) : (
          <div className="orders-grid">
            {orders.map(order => (
              <div key={order._id} className="order-premium-card animate-fade-in">
                <div className="order-top">
                  <div className="order-id-block">
                    <span className="order-date">{new Date(order.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                    <h3 className="order-id">ORD-{order._id.toString().slice(-6).toUpperCase()}</h3>
                  </div>
                  <div className="order-status-pill">
                    <FaCheckCircle /> {order.status}
                  </div>
                </div>

                <div className="order-items-list">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="order-item-row">
                      <div className="item-icon-circle">{getIcon(item.type)}</div>
                      <div className="item-main">
                        <h4>{item.name}</h4>
                        <div className="item-meta">
                           <span className="type-tag">{item.type}</span>
                           {item.seat && <span>• Seat {item.seat}</span>}
                           {item.size && <span>• Size {item.size}</span>}
                        </div>
                      </div>
                      <div className="item-price">£{item.price.toFixed(2)}</div>
                    </div>
                  ))}
                </div>

                <div className="order-summary-footer">
                  <div className="payment-meta">
                    <span className="pay-method">{order.paymentMethod} Payment</span>
                    <span className="total-label">Total Amount</span>
                  </div>
                  <div className="grand-total">
                    £{order.totalAmount.toFixed(2)}
                  </div>
                </div>
                
                <div className="order-card-action">
                   Manage Order <FaChevronRight />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PurchaseHistory;
