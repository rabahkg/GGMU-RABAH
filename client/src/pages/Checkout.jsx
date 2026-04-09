import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { FaLock, FaCreditCard, FaMobileAlt, FaCheckCircle, FaTrash, FaTicketAlt, FaShoppingBag, FaArrowLeft, FaCheckSquare, FaSquare, FaUser, FaPiggyBank, FaShieldAlt, FaRegSadTear, FaBolt } from 'react-icons/fa';
import './Checkout.css';

const Checkout = () => {
  const navigate = useNavigate();
  const { cartItems, removeFromCart, checkoutCart } = useCart();
  const { user } = useAuth();
  
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState(user?.role === 'admin' ? '' : user?.email || '');
  const [customerName, setCustomerName] = useState(user?.role === 'admin' ? '' : user?.name || '');
  const [shippingAddress, setShippingAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [upiId, setUpiId] = useState('');
  const [selectedItemIds, setSelectedItemIds] = useState([]);

  useEffect(() => {
    window.scrollTo(0, 0);
    setSelectedItemIds(cartItems.map(i => i.cartId));
  }, [cartItems.length]);

  const selectedItems = cartItems.filter(item => selectedItemIds.includes(item.cartId));
  const total = selectedItems.reduce((acc, item) => acc + item.price, 0).toFixed(2);

  const toggleItemSelection = (cartId) => {
    setSelectedItemIds(prev => 
      prev.includes(cartId) ? prev.filter(id => id !== cartId) : [...prev, cartId]
    );
  };

  const handleRemove = (cartId) => {
    removeFromCart(cartId);
    setSelectedItemIds(prev => prev.filter(id => id !== cartId));
  };

  const handleCheckout = (e) => {
    e.preventDefault();
    if (selectedItems.length === 0) return;
    
    setLoading(true);
    const host = window.location.hostname;
    const apiUrl = `http://${host}:5000/api/checkout/secure`;

    fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        items: selectedItems, 
        email, 
        customerName,
        shippingAddress,
        paymentDetails: paymentMethod === 'UPI' ? `UPI: ${upiId}` : 'Card', 
        userId: user?.id 
      })
    })
    .then(res => res.json())
    .then(data => {
      setTimeout(() => {
        setLoading(false);
        if (data.success) {
          checkoutCart(selectedItems, { method: paymentMethod, last4: 'XXXX' });
          setStep(3);
        } else {
          alert(data.message);
        }
      }, 3000);
    })
    .catch(err => {
      setLoading(false);
      alert('Secure connection failed.');
    });
  };

  if (cartItems.length === 0 && step !== 3) {
    return (
      <div className="checkout-page empty-cart-wrapper">
        <div className="empty-cart-container container">
          <div className="empty-visual">
             <div className="crest-ghost-box">
                <img src="https://upload.wikimedia.org/wikipedia/en/7/7a/Manchester_United_FC_crest.svg" alt="MUFC" />
             </div>
             <FaRegSadTear className="sad-icon" />
          </div>
          <h1>YOUR BAG IS EMPTY</h1>
          <p>Explore our latest kits and tickets to get started.</p>
          <div className="empty-actions">
             <button className="btn btn-red" onClick={() => navigate('/store')}>SHOP MEGASTORE</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      {loading && (
        <div className="secure-processing-overlay">
          <div className="processing-content">
            <div className="spinning-crest">
              <img src="https://upload.wikimedia.org/wikipedia/en/7/7a/Manchester_United_FC_crest.svg" alt="MUFC" />
            </div>
            <h3>VERIFYING TRANSACTION...</h3>
            <p>Encrypting your payment via MUFC Secure Gateway</p>
          </div>
        </div>
      )}

      <div className="checkout-header">
        <div className="container">
           <div className="header-top-nav">
              <div className="brand-sec">
                <img src="https://upload.wikimedia.org/wikipedia/en/7/7a/Manchester_United_FC_crest.svg" width="36" alt="MUFC" />
                <span>UNITED <span>SECURE</span></span>
              </div>
              <div className="p-ssl-badge"><FaShieldAlt /> SECURE SYSTEM</div>
           </div>
           <div className="m-stepper">
              <div className={`m-step ${step >= 1 ? 'active' : ''}`}>BAG</div>
              <div className="m-dot"></div>
              <div className={`m-step ${step >= 2 ? 'active' : ''}`}>PAYMENT</div>
              <div className="m-dot"></div>
              <div className={`m-step ${step === 3 ? 'active' : ''}`}>FINISH</div>
           </div>
        </div>
      </div>

      <div className="container checkout-container">
        {step === 1 && (
          <div className="minimal-summary-view animate-fade-in">
            <div className="view-grid">
               <div className="items-column">
                  {cartItems.map(item => (
                    <div key={item.cartId} className={`item-row ${selectedItemIds.includes(item.cartId) ? 'selected' : 'dimmed'}`}>
                      <div className="row-check" onClick={() => toggleItemSelection(item.cartId)}>
                        {selectedItemIds.includes(item.cartId) ? <FaCheckSquare className="on" /> : <FaSquare className="off" />}
                      </div>
                      <div className="row-info" onClick={() => toggleItemSelection(item.cartId)}>
                        <h4>{item.name || item.opponent}</h4>
                        <p>{item.size ? `Size ${item.size}` : item.seat ? `Seat ${item.seat}` : 'Store Item'}</p>
                      </div>
                      <div className="row-price">£{item.price.toFixed(2)}</div>
                      <button className="row-del" onClick={() => handleRemove(item.cartId)}><FaTrash /></button>
                    </div>
                  ))}
               </div>

               <div className="bill-column">
                  <div className="clean-bill-card">
                     <h3>BAG SUMMARY</h3>
                     <div className="bill-item"><span>Selection Subtotal</span><span>£{total}</span></div>
                     <div className="bill-item"><span>Delivery</span><span className="free">Free</span></div>
                     <div className="bill-divider"></div>
                     <div className="bill-total"><span>Total</span><span>£{total}</span></div>
                     <button className="btn btn-red w-full mt-8 py-4" disabled={selectedItems.length === 0} onClick={() => setStep(2)}>
                        CHECK OUT NOW
                     </button>
                     <p className="secure-tag"><FaLock /> United Secure Checkout</p>
                  </div>
               </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="minimal-payment-view animate-fade-in">
            <button className="back-link-btn" onClick={() => setStep(1)}><FaArrowLeft /> Edit Bag</button>
            <div className="view-grid">
               <div className="items-column">
                  <div className="clean-form-block">
                     <h3>CUSTOMER INFORMATION</h3>
                     <div className="input-grid">
                        <input type="text" placeholder="Full Name" value={customerName} onChange={(e) => setCustomerName(e.target.value)} required />
                        <input type="email" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} required />
                     </div>
                     <textarea placeholder="Shipping Address" value={shippingAddress} onChange={(e) => setShippingAddress(e.target.value)} rows="2" required className="mt-4"></textarea>

                     <h3 className="mt-12">PAYMENT METHOD</h3>
                     <div className="clean-method-picker">
                        <div className={`p-method ${paymentMethod === 'UPI' ? 'active' : ''}`} onClick={() => setPaymentMethod('UPI')}>
                           <FaMobileAlt /> UPI
                        </div>
                        <div className={`p-method ${paymentMethod === 'Card' ? 'active' : ''}`} onClick={() => setPaymentMethod('Card')}>
                           <FaCreditCard /> CARD
                        </div>
                     </div>

                     {paymentMethod === 'UPI' && (
                        <div className="ultra-clean-upi animate-slide-up">
                           <div className="upi-input-row">
                              <FaBolt className="upi-fast-icon" />
                              <input type="text" placeholder="Enter UPI ID (e.g. name@okaxis)" value={upiId} onChange={(e) => setUpiId(e.target.value)} required />
                           </div>
                           <p className="upi-hint">Proceed to your UPI app for authorization after clicking pay.</p>
                        </div>
                     )}
                  </div>
               </div>

               <div className="bill-column">
                  <div className="ultra-clean-total-card">
                     <span className="card-lbl">PAYABLE AMOUNT</span>
                     <span className="card-val">£{total}</span>
                     <button onClick={handleCheckout} className="btn btn-red w-full py-5 rounded-lg font-bold text-lg">PAY SECURELY</button>
                     <div className="secure-footer"><FaShieldAlt /> ENCRYPTED BY MUFC GATEWAY</div>
                  </div>
               </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="success-section text-center animate-zoom-in">
            <div className="success-content">
              <FaCheckCircle className="success-icon" />
              <h2>ORDER SUCCESSFUL!</h2>
              <p>Your payment has been officially processed. Welcome to the family.</p>
              <div className="receipt-box-clean">
                 <img src="https://upload.wikimedia.org/wikipedia/en/7/7a/Manchester_United_FC_crest.svg" width="50" alt="MUFC" />
                 <p className="mt-4">Order ID: <strong>ORD-{Math.random().toString(36).substring(7).toUpperCase()}</strong></p>
              </div>
              <div className="success-actions-row">
                 <button className="btn btn-red" onClick={() => navigate('/history')}>My History</button>
                 <button className="btn btn-outline" onClick={() => navigate('/')}>Home</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Checkout;
