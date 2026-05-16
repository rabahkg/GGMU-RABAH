import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { FaChair, FaShoppingCart, FaCreditCard, FaChevronLeft, FaCheck } from 'react-icons/fa';
import './TicketCheckout.css';

const TicketCheckout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const ticket = location.state?.ticket;
  
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!ticket) {
      navigate('/tickets');
    }
  }, [ticket, navigate]);

  if (!ticket) return null;

  // 4 Sides of the Stadium
  const stands = [
    { id: 'North', name: 'Sir Alex Ferguson Stand', type: 'Premium', rows: ['N-A', 'N-B', 'N-C', 'N-D'], cols: [1,2,3,4,5,6,7,8,9,10] },
    { id: 'South', name: 'Sir Bobby Charlton Stand', type: 'Family', rows: ['S-A', 'S-B', 'S-C'], cols: [1,2,3,4,5,6,7,8] },
    { id: 'West', name: 'Stretford End', type: 'Standard', rows: ['W-A', 'W-B', 'W-C', 'W-D', 'W-E'], cols: [1,2,3,4,5,6] },
    { id: 'East', name: 'East Stand', type: 'Standard', rows: ['E-A', 'E-B', 'E-C', 'E-D'], cols: [1,2,3,4,5,6] }
  ];
  
  const checkIsBooked = (standId, row, col) => {
    // Make pseudo-random bookings
    const seed = standId.length + row.charCodeAt(row.length - 1) + col;
    if (seed % 3 === 0) return true;
    if (standId === 'North' && col > 3 && col < 8) return true;
    return false;
  };

  let bookedCount = 0;
  let availableCount = 0;
  stands.forEach(stand => {
    stand.rows.forEach(r => {
      stand.cols.forEach(c => {
        if (checkIsBooked(stand.id, r, c)) bookedCount++;
        else availableCount++;
      });
    });
  });
  
  const handleSeatSelect = (stand, seatId) => {
    const isAlreadySelected = selectedSeats.find(s => s.seatId === seatId);
    let updatedSeats;
    if (isAlreadySelected) {
      updatedSeats = selectedSeats.filter(s => s.seatId !== seatId);
    } else {
      updatedSeats = [...selectedSeats, { stand, seatId }];
    }
    setSelectedSeats(updatedSeats);
    
    setToast(`You have selected ${updatedSeats.length} ticket(s)`);
    if (window.seatToastTimeout) clearTimeout(window.seatToastTimeout);
    window.seatToastTimeout = setTimeout(() => {
      setToast(null);
    }, 2000);
  };

  const getTotalPrice = () => {
    return selectedSeats.reduce((total, seatMap) => {
      let finalPrice = ticket.price;
      if (seatMap.stand.type === 'Premium') finalPrice += 20;
      if (seatMap.stand.type === 'Family') finalPrice -= 10;
      return total + finalPrice;
    }, 0);
  };

  const handleAddToCart = () => {
    if (selectedSeats.length === 0) return;
    
    selectedSeats.forEach(seatMap => {
      let finalPrice = ticket.price;
      if (seatMap.stand.type === 'Premium') finalPrice += 20;
      if (seatMap.stand.type === 'Family') finalPrice -= 10;

      addToCart({ 
        ...ticket, 
        type: 'ticket', 
        seat: seatMap.seatId, 
        stand: seatMap.stand.name,
        price: finalPrice
      });
    });
    
    setToast(`${selectedSeats.length} Ticket(s) added to your Cart!`);
    setSelectedSeats([]);
    if (window.seatToastTimeout) clearTimeout(window.seatToastTimeout);
    window.seatToastTimeout = setTimeout(() => setToast(null), 3000);
  };

  const handleBuyNow = () => {
    if (selectedSeats.length === 0) return;
    
    selectedSeats.forEach(seatMap => {
      let finalPrice = ticket.price;
      if (seatMap.stand.type === 'Premium') finalPrice += 20;
      if (seatMap.stand.type === 'Family') finalPrice -= 10;

      addToCart({ 
        ...ticket, 
        type: 'ticket', 
        seat: seatMap.seatId, 
        stand: seatMap.stand.name,
        price: finalPrice
      });
    });
    
    setToast('Proceeding to Checkout...');
    if (window.seatToastTimeout) clearTimeout(window.seatToastTimeout);
    window.seatToastTimeout = setTimeout(() => {
      setToast(null);
      navigate('/checkout');
    }, 1500);
  };

  return (
    <div className="tc-page-premium">
      <AnimatePresence>
        {toast && (
          <motion.div 
            className="global-toast"
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 50, opacity: 0 }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="tc-hero">
        <div className="tc-hero-overlay"></div>
        <div className="container tc-hero-content">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <span className="tc-label">SEAT SELECTION</span>
            <h1>{ticket.opponent.toUpperCase()}</h1>
            <p>{ticket.competition} • {ticket.date} • KO {ticket.time}</p>
          </motion.div>
        </div>
      </div>

      <div className="container tc-main">
        <motion.button 
          className="back-btn-p" 
          onClick={() => navigate('/tickets')}
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
        >
          <FaChevronLeft /> <span>BACK TO FIXTURES</span>
        </motion.button>

        <div className="tc-grid">
          <motion.div 
            className="tc-left"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="tc-stats-panel">
              <div className="stat-p">
                <span>VENUE</span>
                <h4>OLD TRAFFORD</h4>
              </div>
              <div className="stat-p">
                <span>AVAILABLE</span>
                <h4 className="text-green">{availableCount}</h4>
              </div>
              <div className="stat-p">
                <span>BOOKED</span>
                <h4 className="text-red">{bookedCount}</h4>
              </div>
              <div className="stat-p">
                <span>SELECTED</span>
                <h4 className="text-gold">{selectedSeats.length}</h4>
              </div>
            </div>

            <div className="stadium-wrapper-p">
              <div className="stadium-layout-p">
                {stands.map(stand => (
                  <div key={stand.id} className={`stand-p stand-${stand.id.toLowerCase()}`}>
                    <div className="stand-header">
                      <h4>{stand.name}</h4>
                      <span>{stand.type}</span>
                    </div>
                    <div className="seats-grid-p">
                      {stand.rows.map(row => (
                        <div key={row} className="seat-row-p">
                          <span className="row-label">{row.split('-')[1]}</span>
                          {stand.cols.map(col => {
                            const seatId = `${row}-${col}`;
                            const isBooked = checkIsBooked(stand.id, row, col);
                            const isSelected = selectedSeats.some(s => s.seatId === seatId);
                            return (
                              <button
                                key={seatId}
                                className={`seat-p ${isBooked ? 'booked' : ''} ${isSelected ? 'selected' : ''}`}
                                disabled={isBooked}
                                onClick={() => handleSeatSelect(stand, seatId)}
                                title={`${stand.name} | Row ${row} Seat ${col}`}
                              >
                                {isSelected ? <FaCheck className="seat-check" /> : <FaChair />}
                              </button>
                            )
                          })}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
                <div className="pitch-p">
                  <div className="pitch-center-circle"></div>
                  <div className="pitch-line"></div>
                </div>
              </div>
            </div>

            <div className="tc-legend">
              <div className="legend-item-p"><span className="l-box available"></span> AVAILABLE</div>
              <div className="legend-item-p"><span className="l-box selected"></span> SELECTED</div>
              <div className="legend-item-p"><span className="l-box booked"></span> BOOKED</div>
            </div>
          </motion.div>

          <motion.div 
            className="tc-right"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="tc-summary-card">
              <h3>YOUR SELECTION</h3>
              
              <div className="selected-seats-list">
                {selectedSeats.length === 0 ? (
                  <div className="empty-seats-p">
                    <FaChair />
                    <p>Select seats from the stadium map to continue.</p>
                  </div>
                ) : (
                  <AnimatePresence>
                    {selectedSeats.map((s, idx) => {
                      let finalPrice = ticket.price;
                      if (s.stand.type === 'Premium') finalPrice += 20;
                      if (s.stand.type === 'Family') finalPrice -= 10;
                      
                      return (
                        <motion.div 
                          key={s.seatId} 
                          className="selected-seat-item"
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, height: 0 }}
                        >
                          <div className="ss-info">
                            <span className="ss-stand">{s.stand.name}</span>
                            <span className="ss-seat">Seat {s.seatId}</span>
                          </div>
                          <div className="ss-price">£{finalPrice}</div>
                        </motion.div>
                      )
                    })}
                  </AnimatePresence>
                )}
              </div>

              <div className="tc-total-block">
                <span>TOTAL DUE</span>
                <h3>£{getTotalPrice().toFixed(2)}</h3>
              </div>

              <div className="tc-actions">
                <button 
                  className="btn-outline-gold btn-w-full mb-3" 
                  disabled={selectedSeats.length === 0}
                  onClick={handleAddToCart}
                >
                  <FaShoppingCart /> <span>ADD TO CART</span>
                </button>
                <button 
                  className="btn-premium btn-w-full" 
                  disabled={selectedSeats.length === 0}
                  onClick={handleBuyNow}
                >
                  <span>PROCEED TO SECURE CHECKOUT</span>
                  <FaCreditCard />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default TicketCheckout;
