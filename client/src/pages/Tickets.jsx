import React, { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import { FaCalendarAlt, FaClock, FaMapMarkerAlt, FaTicketAlt, FaPrint, FaMobileAlt, FaWheelchair, FaTrophy, FaSearch, FaFilter, FaSortAmountDown, FaArrowRight, FaChevronRight } from 'react-icons/fa'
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
      .catch(() => setTickets(TICKETS))
  }, [])

  const getFilteredTickets = () => {
    let filtered = activeCategory === 'All' 
      ? [...tickets] 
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

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  return (
    <div className="tickets-page">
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
      
      <div className="page-hero tickets-hero">
        <div className="page-hero-overlay"></div>
        <div className="page-hero-content container">
          <motion.span 
            className="label"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            THE THEATRE OF DREAMS
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            MATCHDAY <span>EXPERIENCE</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            Witness the passion. Secure your seat for the most iconic fixtures in global football.
          </motion.p>
        </div>
      </div>

      <section className="tickets-controls-section">
        <div className="container">
          <div className="tickets-controls-grid">
            <div className="search-wrapper">
              <FaSearch />
              <input 
                type="text" 
                placeholder="Search by opponent..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <div className="filter-wrapper">
              <div className="category-list">
                {CATEGORIES.map(cat => (
                  <button 
                    key={cat} 
                    className={`cat-btn ${activeCategory === cat ? 'active' : ''}`}
                    onClick={() => setActiveCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="sort-wrapper">
              <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
                <option>Date: Earliest</option>
                <option>Price: Low to High</option>
                <option>Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      <section className="section matches-section">
        <div className="container">
          <motion.div 
            className="tickets-grid"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <AnimatePresence mode='popLayout'>
              {filteredTickets.map(t => (
                <MatchCard 
                  key={t.id} 
                  match={t} 
                  onBook={handleBooking} 
                />
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      <section className="section-sm stadium-info-row">
        <div className="container">
          <div className="info-cards-grid">
            {[
              { icon: <FaPrint />, title: 'DIGITAL TICKETING', text: 'Secure mobile tickets delivered instantly to your device.' },
              { icon: <FaMobileAlt />, title: 'STADIUM APP', text: 'Order food, access your seat, and get live stats in-game.' },
              { icon: <FaWheelchair />, title: 'ACCESSIBILITY', text: 'Full support for disabled supporters throughout Old Trafford.' },
            ].map(i => (
              <div key={i.title} className="info-card-minimal">
                <span className="info-icon-m">{i.icon}</span>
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

const MatchCard = ({ match, onBook }) => {
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } }
  };

  return (
    <motion.div 
      className="match-card"
      variants={itemVariants}
      layout
    >
      <div className="match-card-top">
        <div className={`comp-badge ${match.competition === 'Premier League' ? 'pl' : 'ucl'}`}>
          {match.badge}
        </div>
        <span className="comp-name">{match.competition}</span>
      </div>

      <div className="match-teams-display">
        <div className="team-box">
          <img src="https://upload.wikimedia.org/wikipedia/en/7/7a/Manchester_United_FC_crest.svg" alt="Man Utd" />
          <span>UNITED</span>
        </div>
        <div className="match-vs">
          <div className="vs-line"></div>
          <span className="vs-text">VS</span>
          <div className="vs-line"></div>
        </div>
        <div className="team-box">
          <img src={match.vs_badge} alt={match.opponent} />
          <span>{match.opponent.split(' ')[0].toUpperCase()}</span>
        </div>
      </div>

      <div className="match-info-grid">
        <div className="info-item">
          <FaCalendarAlt />
          <span>{match.date}</span>
        </div>
        <div className="info-item">
          <FaClock />
          <span>{match.time} KO</span>
        </div>
        <div className="info-item">
          <FaMapMarkerAlt />
          <span>{match.stand}</span>
        </div>
        <div className="info-item">
          <FaTicketAlt />
          <span>{match.category}</span>
        </div>
      </div>

      <div className="match-card-footer">
        <div className="price-tag">
          <span className="price-label">Tickets from</span>
          <span className="price-value">£{match.price}</span>
        </div>
        <div className={`status-badge ${match.availability.toLowerCase().replace(' ','-')}`}>
          {match.availability}
        </div>
      </div>

      <div className="match-action">
        {match.availability === 'Sold Out' ? (
          <button className="btn-premium btn-sold-out" disabled>
            <span>SOLD OUT</span>
          </button>
        ) : (
          <button className="btn-premium btn-w-full" onClick={() => onBook(match)}>
            <span>BOOK NOW</span>
            <FaArrowRight />
          </button>
        )}
      </div>
    </motion.div>
  );
};

export default Tickets;
