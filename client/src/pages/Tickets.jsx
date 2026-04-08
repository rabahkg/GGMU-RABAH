import React, { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { FaCalendarAlt, FaClock, FaMapMarkerAlt, FaTicketAlt, FaPrint, FaMobileAlt, FaWheelchair, FaTrophy, FaSearch, FaFilter, FaSortAmountDown } from 'react-icons/fa'
import './Tickets.css'

const TICKETS = [
  { id: 1, opponent: 'Arsenal FC', date: 'Sun 6 Apr 2025', time: '16:30', competition: 'Premier League', stand: 'Sir Alex Ferguson Stand', category: 'Premium', price: 85, availability: 'Available', badge: 'RED', vs_badge: 'https://upload.wikimedia.org/wikipedia/en/5/53/Arsenal_FC.svg' },
  { id: 2, opponent: 'Liverpool FC', date: 'Sun 13 Apr 2025', time: '13:30', competition: 'Premier League', stand: 'Stretford End', category: 'Standard', price: 55, availability: 'Limited', badge: 'RED', vs_badge: 'https://upload.wikimedia.org/wikipedia/en/0/0c/Liverpool_FC.svg' },
  { id: 3, opponent: 'Chelsea FC', date: 'Sun 20 Apr 2025', time: '15:00', competition: 'Premier League', stand: 'East Stand', category: 'Standard', price: 50, availability: 'Available', badge: 'RED', vs_badge: 'https://upload.wikimedia.org/wikipedia/en/c/cc/Chelsea_FC.svg' },
  { id: 4, opponent: 'Manchester City', date: 'Sun 27 Apr 2025', time: '17:30', competition: 'Premier League', stand: 'North Stand', category: 'Premium', price: 95, availability: 'Sold Out', badge: 'RED', vs_badge: 'https://upload.wikimedia.org/wikipedia/en/e/eb/Manchester_City_FC_badge.svg' },
  { id: 5, opponent: 'Tottenham Hotspur', date: 'Sun 4 May 2025', time: '15:00', competition: 'Premier League', stand: 'Sir Alex Ferguson Stand', category: 'Family', price: 40, availability: 'Available', badge: 'RED', vs_badge: 'https://upload.wikimedia.org/wikipedia/en/b/b4/Tottenham_Hotspur.svg' },
  { id: 6, opponent: 'Newcastle United', date: 'Sun 11 May 2025', time: '15:00', competition: 'Premier League', stand: 'Stretford End', category: 'Standard', price: 48, availability: 'Available', badge: 'RED', vs_badge: 'https://upload.wikimedia.org/wikipedia/en/5/56/Newcastle_United_Logo.svg' },
  { id: 7, opponent: 'Aston Villa', date: 'Sun 18 May 2025', time: '16:00', competition: 'Premier League', stand: 'East Stand', category: 'Premium', price: 72, availability: 'Available', badge: 'RED', vs_badge: 'https://upload.wikimedia.org/wikipedia/en/f/f9/Aston_Villa_FC_crest_%282016%29.svg' },
  { id: 8, opponent: 'West Ham United', date: 'Sun 25 May 2025', time: '15:00', competition: 'Premier League', stand: 'North Stand', category: 'Standard', price: 45, availability: 'Limited', badge: 'RED', vs_badge: 'https://upload.wikimedia.org/wikipedia/en/c/c2/West_Ham_United_FC_logo.svg' },
  { id: 9, opponent: 'Real Madrid', date: 'Mon 2 Jun 2025', time: '20:00', competition: 'UEFA Champions League', stand: 'Sir Alex Ferguson Stand', category: 'Premium', price: 130, availability: 'Limited', badge: 'UCL', vs_badge: 'https://upload.wikimedia.org/wikipedia/en/5/56/Real_Madrid_CF.svg' },
  { id: 10, opponent: 'Bayern Munich', date: 'Tue 10 Jun 2025', time: '20:00', competition: 'UEFA Champions League', stand: 'Stretford End', category: 'Premium', price: 125, availability: 'Available', badge: 'UCL', vs_badge: 'https://upload.wikimedia.org/wikipedia/commons/1/1b/FC_Bayern_M%C3%BCnchen_logo_%282017%29.svg' },
]

const CATEGORIES = ['All', 'Standard', 'Premium', 'Family']

const Tickets = () => {
  const [tickets, setTickets] = useState([])
  const [activeCategory, setActiveCategory] = useState('All')
  const [searchTerm, setSearchTerm] = useState('')
  const [sortOrder, setSortOrder] = useState('Date: Earliest')
  const [toast, setToast] = useState(null)
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()

  useEffect(() => {
    fetch('/api/tickets')
      .then(res => res.json())
      .then(data => setTickets(data))
      .catch(() => setTickets(TICKETS)) // Fallback to our local constant if server is off
  }, [])

  const getFilteredTickets = () => {
    let filtered = activeCategory === 'All' 
      ? tickets 
      : tickets.filter(t => t.category === activeCategory)
    
    if (searchTerm) {
      filtered = filtered.filter(t => t.opponent.toLowerCase().includes(searchTerm.toLowerCase()))
    }
    
    if (sortOrder === 'Price: Low to High') {
      filtered.sort((a,b) => a.price - b.price)
    } else if (sortOrder === 'Price: High to Low') {
      filtered.sort((a,b) => b.price - a.price)
    }
    
    return filtered
  }

  const filteredTickets = getFilteredTickets()

  const handleBooking = (match) => {
    if (!user) {
      setToast('Please login to book tickets!');
      setTimeout(() => {
        setToast(null);
        navigate('/login', { state: { from: location.pathname } });
      }, 1500);
      return;
    }
    navigate('/ticket-checkout', { state: { ticket: match } })
  }

  return (
    <div className="tickets-page">
      {toast && <div className="toast">{toast}</div>}
      
      <div className="page-hero tickets-hero">
        <div className="page-hero-content container">
          <span className="label">Matchday</span>
          <h1>OFFICIAL <span>TICKET</span> HUB</h1>
          <p>The only place to secure your official home match tickets for every competition this season.</p>
        </div>
        <div className="page-hero-decor">TICKETS</div>
      </div>

      <section className="section-sm filter-section">
        <div className="container">
          <div className="store-controls" style={{marginBottom: '20px'}}>
            <div className="search-box">
              <FaSearch />
              <input 
                type="text" 
                placeholder="Search opponent..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <div className="sort-box">
              <FaSortAmountDown />
              <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
                <option>Date: Earliest</option>
                <option>Price: Low to High</option>
                <option>Price: High to Low</option>
              </select>
            </div>
          </div>

          <div className="filters">
            <span className="filter-label"><FaFilter /> Category:</span>
            {CATEGORIES.map(cat => (
              <button 
                key={cat} 
                className={`filter-btn ${activeCategory === cat ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="section tickets-grid-section">
        <div className="container">
          <div className="tickets-grid">
            {filteredTickets.map(t => (
              <div key={t.id} className="ticket-card">
                <div className="ticket-header">
                  <div className={`competition-badge ${t.competition === 'Premier League' ? 'pl' : 'ucl'}`}>
                    {t.badge}
                  </div>
                  <div className="match-competition">{t.competition}</div>
                </div>
                
                <div className="match-teams">
                  <div className="team home-team">
                    <img src="https://upload.wikimedia.org/wikipedia/en/7/7a/Manchester_United_FC_crest.svg" alt="Man Utd" />
                    <span>MAN UTD</span>
                  </div>
                  <div className="vs-circle">VS</div>
                  <div className="team away-team">
                    <img src={t.vs_badge} alt={t.opponent} />
                    <span>{t.opponent.split(' ')[0].toUpperCase()}</span>
                  </div>
                </div>

                <div className="ticket-details">
                  <div className="ticket-detail"><FaCalendarAlt /> {t.date}</div>
                  <div className="ticket-detail"><FaClock /> Kick-off {t.time}</div>
                  <div className="ticket-detail"><FaMapMarkerAlt /> {t.stand}</div>
                  <div className="ticket-detail"><FaTicketAlt /> {t.category}</div>
                </div>

                <div className="ticket-footer">
                  <div className="ticket-price">From <span>£{t.price}</span></div>
                  <div className={`ticket-status ${t.availability.toLowerCase().replace(' ','-')}`}>
                    {t.availability}
                  </div>
                </div>

                <div className="ticket-action">
                  {t.availability === 'Sold Out' ? (
                    <button className="btn btn-classic-modern btn-sold-out" disabled>Sold Out</button>
                  ) : (
                    <button className="btn btn-classic-modern btn-red" onClick={() => handleBooking(t)}>
                      Book Now
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-sm faq-section">
        <div className="container">
          <div className="info-grid">
            {[
              { icon: <FaPrint />, title: 'Print or Mobile', text: 'Your ticket is valid digitally on your phone or as a printout.' },
              { icon: <FaMobileAlt />, title: 'Arrive Early', text: 'Gates open 90 minutes before kick-off. Enjoy the pre-match atmosphere.' },
              { icon: <FaWheelchair />, title: 'Accessibility', text: 'Dedicated accessible seating and facilities available throughout the stadium.' },
            ].map(i => (
              <div key={i.title} className="info-card">
                <span className="info-icon">{i.icon}</span>
                <h3>{i.title}</h3>
                <p>{i.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

export default Tickets
