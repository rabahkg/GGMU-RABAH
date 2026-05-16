import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { FaLock, FaCreditCard, FaMobileAlt, FaCheckCircle, FaTrash, FaTicketAlt, FaShoppingBag, FaArrowLeft, FaCheckSquare, FaSquare, FaUser, FaPiggyBank, FaShieldAlt, FaRegSadTear, FaBolt, FaCcVisa, FaCcMastercard, FaCcAmex, FaPaypal, FaApplePay, FaGooglePay, FaDownload, FaEnvelope, FaHistory } from 'react-icons/fa';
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
  const [paymentMethod, setPaymentMethod] = useState('Card');
  const [upiId, setUpiId] = useState('');
  const [cardDetails, setCardDetails] = useState({
    name: '',
    number: '',
    expiry: '',
    cvc: ''
  });
  const [confirmedInstructions, setConfirmedInstructions] = useState(false);
  const [selectedItemIds, setSelectedItemIds] = useState([]);
  const [orderRef] = useState(`ORD-${Math.random().toString(36).substring(2,10).toUpperCase()}`);

  useEffect(() => {
    window.scrollTo(0, 0);
    setSelectedItemIds(cartItems.map(i => i.cartId));
  }, [cartItems.length]);

  const selectedItems = cartItems.filter(item => selectedItemIds.includes(item.cartId));
  const total = selectedItems.reduce((acc, item) => acc + item.price, 0).toFixed(2);
  const cardDigits = cardDetails.number.replace(/\D/g, '');
  const isCardReady = cardDetails.name.trim() && cardDigits.length >= 15 && cardDetails.expiry.length === 5 && cardDetails.cvc.length >= 3;
  const isPaymentReady = paymentMethod === 'UPI' ? upiId && confirmedInstructions : isCardReady;

  const handlePaymentMethodChange = (method) => {
    setPaymentMethod(method);
    setConfirmedInstructions(false);
  };

  const handleCardChange = (field, value) => {
    let cleanValue = value;
    if (field === 'number') {
      cleanValue = value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
    }
    if (field === 'expiry') {
      const digits = value.replace(/\D/g, '').slice(0, 4);
      cleanValue = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
    }
    if (field === 'cvc') {
      cleanValue = value.replace(/\D/g, '').slice(0, 4);
    }
    setCardDetails(prev => ({ ...prev, [field]: cleanValue }));
  };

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
    const apiUrl = `/api/checkout/secure`;

    fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        items: selectedItems, 
        email, 
        customerName,
        shippingAddress,
        paymentDetails: paymentMethod === 'UPI' ? `UPI: ${upiId}` : `Card ending ${cardDigits.slice(-4)}`, 
        userId: user?.id 
      })
    })
    .then(res => res.json())
    .then(data => {
      setTimeout(() => {
        setLoading(false);
        if (data.success) {
          checkoutCart(selectedItems, { method: paymentMethod, last4: paymentMethod === 'Card' ? cardDigits.slice(-4) : 'XXXX' });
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
      <AnimatePresence>
        {loading && (
          <motion.div 
            className="secure-processing-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="processing-content">
              <div className="spinning-crest">
                <img src="https://upload.wikimedia.org/wikipedia/en/7/7a/Manchester_United_FC_crest.svg" alt="MUFC" />
              </div>
              <h3>PROCESSING PAYMENT</h3>
              <p>Please do not close or refresh this window.</p>
              <div className="secure-badge-process"><FaLock /> 256-BIT SSL ENCRYPTION</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="checkout-header">
        <div className="container">
           <div className="header-top-nav">
              <div className="brand-sec" onClick={() => navigate('/')} style={{cursor: 'pointer'}}>
                <img src="https://upload.wikimedia.org/wikipedia/en/7/7a/Manchester_United_FC_crest.svg" width="36" alt="MUFC" />
                <span>UNITED <span>SECURE</span></span>
              </div>
              <div className="p-ssl-badge"><FaShieldAlt /> {step === 3 ? 'PAYMENT COMPLETE' : 'SECURE CHECKOUT'}</div>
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
          <motion.div className="minimal-summary-view" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="view-grid">
               <div className="items-column">
                  <h2 className="section-title">YOUR SELECTION</h2>
                  {cartItems.map(item => (
                    <div key={item.cartId} className={`item-row ${selectedItemIds.includes(item.cartId) ? 'selected' : 'dimmed'}`}>
                      <div className="row-check" onClick={() => toggleItemSelection(item.cartId)}>
                        {selectedItemIds.includes(item.cartId) ? <FaCheckSquare className="on" /> : <FaSquare className="off" />}
                      </div>
                      <div className="item-img-placeholder">
                        {item.image ? (
                          <img src={item.image} alt={item.name} />
                        ) : (
                          item.type === 'ticket' ? <FaTicketAlt /> : <FaShoppingBag />
                        )}
                      </div>
                      <div className="row-info" onClick={() => toggleItemSelection(item.cartId)}>
                        <h4>{item.name || item.opponent}</h4>
                        <p>{item.size ? `Size ${item.size}` : item.seat ? `Seat ${item.seat}` : 'Official Merchandise'}</p>
                      </div>
                      <div className="row-price">£{item.price.toFixed(2)}</div>
                      <button className="row-del" onClick={() => handleRemove(item.cartId)}><FaTrash /></button>
                    </div>
                  ))}
               </div>

               <div className="bill-column">
                  <div className="clean-bill-card">
                     <h3>ORDER SUMMARY</h3>
                     <div className="bill-item"><span>Selection Subtotal</span><span>£{total}</span></div>
                     <div className="bill-item"><span>Secure Delivery</span><span className="free">FREE</span></div>
                     <div className="bill-divider"></div>
                     <div className="bill-total"><span>Total Payable</span><span>£{total}</span></div>
                     <button className="btn btn-red w-full py-4 mt-4" disabled={selectedItems.length === 0} onClick={() => setStep(2)}>
                        CHECK OUT NOW
                     </button>
                     <button className="btn-outline-dark w-full mt-3" style={{ padding: '15px', marginTop: '10px' }} onClick={() => navigate('/history')}>
                        <FaHistory style={{ display: 'inline', marginRight: '8px' }}/> VIEW PURCHASE HISTORY
                     </button>
                     <p className="secure-tag" style={{ marginTop: '20px' }}><FaLock /> United Secure Checkout</p>
                  </div>
               </div>
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div className="minimal-payment-view" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <button className="back-link-btn" onClick={() => setStep(1)}><FaArrowLeft /> EDIT SELECTION</button>
            <div className="view-grid">
               <div className="items-column">
                  <div className="clean-form-block">
                     <h3>CONTACT DETAILS</h3>
                     <div className="input-grid">
                        <div className="gw-field">
                           <label>Full Name</label>
                           <input type="text" placeholder="John Doe" value={customerName} onChange={(e) => setCustomerName(e.target.value)} required />
                        </div>
                        <div className="gw-field">
                           <label>Email Address</label>
                           <input type="email" placeholder="john@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
                        </div>
                     </div>
                     <div className="gw-field mt-4">
                        <label>Shipping / Billing Address</label>
                        <textarea placeholder="123 United Way, Manchester..." value={shippingAddress} onChange={(e) => setShippingAddress(e.target.value)} rows="2" required></textarea>
                     </div>

                     <div className="payment-header-row mt-12">
                        <h3>PAYMENT METHOD</h3>
                        <div className="supported-methods">
                           <FaCcVisa />
                           <FaCcMastercard />
                           <FaCcAmex />
                           <FaGooglePay />
                           <FaApplePay />
                        </div>
                     </div>
                     
                     <div className="clean-method-picker">
                        <div className={`p-method ${paymentMethod === 'Card' ? 'active' : ''}`} onClick={() => handlePaymentMethodChange('Card')}>
                           <div className="pm-info"><FaCreditCard /> Credit / Debit Card</div>
                           <div className="pm-radio"><div className="pm-dot"></div></div>
                        </div>
                        <div className={`p-method ${paymentMethod === 'UPI' ? 'active' : ''}`} onClick={() => handlePaymentMethodChange('UPI')}>
                           <div className="pm-info"><FaMobileAlt /> UPI App (GPay, PhonePe)</div>
                           <div className="pm-radio"><div className="pm-dot"></div></div>
                        </div>
                     </div>

                     <AnimatePresence mode='wait'>
                       {paymentMethod === 'Card' && (
                          <motion.div 
                            key="card"
                            className="modern-card-payment" 
                            initial={{ opacity: 0, height: 0 }} 
                            animate={{ opacity: 1, height: 'auto' }} 
                            exit={{ opacity: 0, height: 0 }}
                          >
                             <div className="gw-card-container">
                                <div className="gw-field full">
                                   <label>Card Number</label>
                                   <div className="gw-input-wrapper">
                                      <FaCreditCard className="gw-icon" />
                                      <input
                                        type="text"
                                        inputMode="numeric"
                                        placeholder="0000 0000 0000 0000"
                                        value={cardDetails.number}
                                        onChange={(e) => handleCardChange('number', e.target.value)}
                                        autoComplete="cc-number"
                                        required
                                      />
                                      <div className="gw-brand-icon">
                                        {cardDetails.number.startsWith('4') ? <FaCcVisa /> : 
                                         cardDetails.number.startsWith('5') ? <FaCcMastercard /> : 
                                         cardDetails.number.startsWith('3') ? <FaCcAmex /> : ''}
                                      </div>
                                   </div>
                                </div>
                                <div className="gw-row">
                                   <div className="gw-field half">
                                      <label>Expiration Date</label>
                                      <input
                                        type="text"
                                        inputMode="numeric"
                                        placeholder="MM / YY"
                                        value={cardDetails.expiry}
                                        onChange={(e) => handleCardChange('expiry', e.target.value)}
                                        autoComplete="cc-exp"
                                        required
                                      />
                                   </div>
                                   <div className="gw-field half">
                                      <label>Security Code</label>
                                      <div className="gw-input-wrapper">
                                         <input
                                           type="password"
                                           inputMode="numeric"
                                           placeholder="CVC"
                                           value={cardDetails.cvc}
                                           onChange={(e) => handleCardChange('cvc', e.target.value)}
                                           autoComplete="cc-csc"
                                           required
                                         />
                                      </div>
                                   </div>
                                </div>
                                <div className="gw-field full">
                                   <label>Name on Card</label>
                                   <input
                                     type="text"
                                     placeholder="Name exactly as it appears on card"
                                     value={cardDetails.name}
                                     onChange={(e) => handleCardChange('name', e.target.value)}
                                     autoComplete="cc-name"
                                     required
                                   />
                                </div>
                             </div>
                             <p className="card-security-note"><FaLock /> Your transaction is secured with 256-bit AES encryption.</p>
                          </motion.div>
                       )}

                       {paymentMethod === 'UPI' && (
                          <motion.div 
                            key="upi"
                            className="ultra-clean-upi"
                            initial={{ opacity: 0, height: 0 }} 
                            animate={{ opacity: 1, height: 'auto' }} 
                            exit={{ opacity: 0, height: 0 }}
                          >
                             <div className="upi-instructions-box">
                                <div className="upi-logos">
                                   <img src="https://upload.wikimedia.org/wikipedia/commons/e/e1/UPI-Logo-vector.svg" alt="UPI" className="upi-logo" />
                                </div>
                                <ol>
                                   <li>Open your UPI App and pay exactly <strong>£{total}</strong> to: <br/> 
                                       <div className="upi-address-box">
                                          <span>mufc.official@upi</span>
                                          <button type="button" onClick={() => navigator.clipboard.writeText('mufc.official@upi')} className="copy-btn">COPY</button>
                                       </div>
                                   </li>
                                   <li>Once successful, enter your 12-digit UTR/Transaction ID below.</li>
                                </ol>
                             </div>

                             <div className="gw-field full mt-4">
                                <label>12-Digit UTR Number</label>
                                <input 
                                  type="text" 
                                  placeholder="e.g. 123456789012" 
                                  value={upiId} 
                                  onChange={(e) => setUpiId(e.target.value.replace(/\D/g, '').slice(0,12))} 
                                  required 
                                />
                             </div>
                             
                             <label className="upi-confirm-label">
                                <input 
                                  type="checkbox" 
                                  checked={confirmedInstructions} 
                                  onChange={(e) => setConfirmedInstructions(e.target.checked)} 
                                />
                                <span>I confirm the payment is complete and the UTR is correct.</span>
                             </label>
                          </motion.div>
                       )}
                     </AnimatePresence>
                  </div>
               </div>

               <div className="bill-column">
                  <div className="ultra-clean-total-card sticky-pay">
                     <span className="card-lbl">TOTAL TO PAY</span>
                     <span className="card-val">£{total}</span>
                     <div className="cart-recap">
                        <span>{selectedItems.length} Item(s)</span>
                        <span className="cursor-pointer" onClick={() => setStep(1)}>Edit</span>
                     </div>
                     <button 
                        onClick={handleCheckout} 
                        disabled={!isPaymentReady || !customerName || !email || !shippingAddress}
                        className={`btn-pay-now ${(!isPaymentReady || !customerName || !email || !shippingAddress) ? 'disabled-btn' : ''}`}
                     >
                        <FaLock /> {paymentMethod === 'UPI' ? 'CONFIRM & PAY' : `PAY £${total}`}
                     </button>
                     <p className="terms-txt">By clicking pay, you agree to Manchester United's Terms of Sale and Privacy Policy.</p>
                     
                     <div className="gateway-badges">
                        <div className="gb-line">POWERED BY</div>
                        <img src="https://upload.wikimedia.org/wikipedia/commons/b/ba/Stripe_Logo%2C_revised_2016.svg" alt="Stripe" className="stripe-logo" />
                     </div>
                  </div>
               </div>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div className="success-receipt-view" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
            <div className="digital-receipt-wrapper">
               <div className="receipt-header">
                  <div className="receipt-status"><FaCheckCircle /> PAYMENT SUCCESSFUL</div>
                  <h2>THANK YOU, {customerName.split(' ')[0].toUpperCase()}</h2>
                  <p>A confirmation email has been sent to <strong>{email}</strong>.</p>
               </div>

               <div className="receipt-body">
                  <div className="receipt-brand">
                     <img src="https://upload.wikimedia.org/wikipedia/en/7/7a/Manchester_United_FC_crest.svg" alt="MUFC" />
                     <div className="brand-text">
                        <strong>MANCHESTER UNITED DIRECT</strong>
                        <span>Official Megastore & Ticketing</span>
                     </div>
                  </div>

                  <div className="receipt-meta-grid">
                     <div className="rm-block">
                        <span className="rm-label">ORDER NUMBER</span>
                        <span className="rm-val">{orderRef}</span>
                     </div>
                     <div className="rm-block">
                        <span className="rm-label">ORDER DATE</span>
                        <span className="rm-val">{new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                     </div>
                     <div className="rm-block">
                        <span className="rm-label">PAYMENT METHOD</span>
                        <span className="rm-val">
                           {paymentMethod === 'Card' ? `•••• ${cardDigits.slice(-4)}` : 'UPI Transfer'}
                        </span>
                     </div>
                  </div>

                  <div className="receipt-items-list">
                     <div className="ri-header">
                        <span>ITEM</span>
                        <span>QTY</span>
                        <span>PRICE</span>
                     </div>
                     {selectedItems.map((item, idx) => (
                        <div key={idx} className="ri-row">
                           <div className="ri-name">
                              <strong>{item.name || item.opponent}</strong>
                              <small>{item.size ? `Size: ${item.size}` : item.seat ? `Seat: ${item.seat}` : 'Merchandise'}</small>
                           </div>
                           <div className="ri-qty">1</div>
                           <div className="ri-price">£{item.price.toFixed(2)}</div>
                        </div>
                     ))}
                  </div>

                  <div className="receipt-totals">
                     <div className="rt-row"><span>Subtotal</span><span>£{total}</span></div>
                     <div className="rt-row"><span>Shipping</span><span>£0.00</span></div>
                     <div className="rt-row rt-grand"><span>TOTAL PAID</span><span>£{total}</span></div>
                  </div>
               </div>

               <div className="receipt-footer">
                  <div className="barcode-placeholder">
                     <div className="bars"></div>
                     <span>{orderRef}</span>
                  </div>
                  <div className="rf-actions">
                     <button className="rf-btn" onClick={() => window.print()}><FaDownload /> Download PDF</button>
                     <button className="rf-btn" onClick={() => window.location.href = `mailto:${email}`}><FaEnvelope /> Email Receipt</button>
                  </div>
               </div>
            </div>

            <div className="success-nav-actions">
               <button className="nav-btn-primary" onClick={() => navigate('/history')}>VIEW IN DASHBOARD</button>
               <button className="nav-btn-secondary" onClick={() => navigate('/store')}>CONTINUE SHOPPING</button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Checkout;

