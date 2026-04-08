import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { FaChair, FaShoppingCart, FaCreditCard } from 'react-icons/fa';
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
    { id: 'North', name: 'Sir Alex Ferguson Stand (Premium)', rows: ['N-A', 'N-B', 'N-C', 'N-D'], cols: [1,2,3,4,5,6,7,8,9,10] },
    { id: 'South', name: 'Sir Bobby Charlton Stand (Family)', rows: ['S-A', 'S-B', 'S-C'], cols: [1,2,3,4,5,6,7,8] },
    { id: 'West', name: 'Stretford End (Standard)', rows: ['W-A', 'W-B', 'W-C', 'W-D', 'W-E'], cols: [1,2,3,4,5,6] },
    { id: 'East', name: 'East Stand (Standard)', rows: ['E-A', 'E-B', 'E-C', 'E-D'], cols: [1,2,3,4,5,6] }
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
      if (seatMap.stand.name.includes('Premium')) finalPrice += 20;
      if (seatMap.stand.name.includes('Family')) finalPrice -= 10;
      return total + finalPrice;
    }, 0);
  };

  const handleAddToCart = () => {
    if (selectedSeats.length === 0) return;
    
    selectedSeats.forEach(seatMap => {
      let finalPrice = ticket.price;
      if (seatMap.stand.name.includes('Premium')) finalPrice += 20;
      if (seatMap.stand.name.includes('Family')) finalPrice -= 10;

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
      if (seatMap.stand.name.includes('Premium')) finalPrice += 20;
      if (seatMap.stand.name.includes('Family')) finalPrice -= 10;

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
    <div className="checkout-page ticket-checkout">
      {toast && <div className="global-toast">{toast}</div>}
      <div className="checkout-header">
        <div className="container">
          <h1>TICKET BOOKING</h1>
          <div className="checkout-steps">
            <span className="step active">1. Select Seat</span>
            <div className="step-line"></div>
            <span className="step">2. Global Cart Payment</span>
          </div>
        </div>
      </div>

      <div className="container checkout-container">
        <div className="seat-selection-section animate-fade-in">
          <h2>Select Your Match Seat</h2>
          <div className="match-info-banner">
            <span className="match-teams">MAN UTD VS {ticket.opponent.toUpperCase()}</span>
            <span>{ticket.date} • {ticket.time}</span>
            <span>All 4 Stands Available</span>
          </div>

          <div className="seat-stats-bar">
            <div className="stat-box">
              <span className="stat-label">Total Valid Capacity</span>
              <span className="stat-value">Old Trafford</span>
            </div>
            <div className="stat-box">
              <span className="stat-label">Available</span>
              <span className="stat-value text-green">{availableCount}</span>
            </div>
            <div className="stat-box">
              <span className="stat-label">Booked</span>
              <span className="stat-value text-red">{bookedCount}</span>
            </div>
            <div className="stat-box">
              <span className="stat-label">Selected</span>
              <span className="stat-value text-gold">{selectedSeats.length}</span>
            </div>
          </div>

          <div className="stadium-layout-wrapper">
            <div className="stadium-layout">
              {stands.map(stand => (
                <div key={stand.id} className={`stand-block stand-${stand.id.toLowerCase()}`}>
                  <h4 className="stand-title">{stand.name}</h4>
                  <div className="seats-grid">
                    {stand.rows.map(row => (
                      <div key={row} className="seat-row">
                        {stand.cols.map(col => {
                          const seatId = `${row}-${col}`;
                          const isBooked = checkIsBooked(stand.id, row, col);
                          const isSelected = selectedSeats.some(s => s.seatId === seatId);
                          return (
                            <button
                              key={seatId}
                              className={`seat ${isBooked ? 'booked' : ''} ${isSelected ? 'selected' : ''}`}
                              disabled={isBooked}
                              onClick={() => handleSeatSelect(stand, seatId)}
                              title={`${stand.id} | Row ${row} Seat ${col}`}
                            >
                              <FaChair />
                            </button>
                          )
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              
              <div className="pitch-center">
                <div className="pitch-screen">PITCH / FIELD</div>
              </div>
            </div>

            <div className="seat-legend" style={{marginTop: '50px'}}>
              <div className="legend-item"><span className="legend-box available"></span> Available</div>
              <div className="legend-item"><span className="legend-box selected"></span> Your Selection</div>
              <div className="legend-item"><span className="legend-box booked"></span> Unavailable</div>
            </div>
          </div>

          <div className="cart-actions mt-8" style={{ display: 'flex', gap: '15px', justifyContent: 'flex-end', marginTop: '40px' }}>
            <button 
              className="btn btn-classic-modern" 
              style={{ background: 'transparent', border: '1px solid var(--color-gold, #c7a353)', color: 'var(--color-gold, #c7a353)' }}
              disabled={selectedSeats.length === 0}
              onClick={handleAddToCart}
            >
              <FaShoppingCart style={{marginRight: '8px'}} /> Add to Cart 
            </button>
            <button 
              className="btn btn-classic-modern btn-red" 
              disabled={selectedSeats.length === 0}
              onClick={handleBuyNow}
            >
              <FaCreditCard style={{marginRight: '8px'}} /> Buy Now 
              {selectedSeats.length > 0 ? ` (£${getTotalPrice().toFixed(2)})` : ''}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketCheckout;
