import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { FaTrophy, FaUserAlt, FaStar, FaGlobeAmericas, FaAward, FaMedal, FaTshirt, FaChevronRight, FaTimes, FaMapMarkerAlt, FaHistory, FaWalking } from 'react-icons/fa';
import './Museum.css';

const fallbackTrophies = [
  { id: 1, name: 'Premier League Title', count: 20, icon: 'trophy', description: 'Record 20 Premier League titles, the most in English football history.', years: '1908, 1911, 1952, 1956, 1957, 1965, 1967, 1993, 1994, 1996, 1997, 1999, 2000, 2001, 2003, 2007, 2008, 2009, 2011, 2013' },
  { id: 2, name: 'UEFA Champions League', count: 3, icon: 'star', description: 'Three European Cup triumphs in 1968, 1999, and 2008.', years: '1968, 1999, 2008' },
  { id: 3, name: 'FA Cup', count: 12, icon: 'medal', description: '12 FA Cup victories, showcasing domestic cup excellence.', years: '1909, 1948, 1963, 1977, 1983, 1985, 1990, 1994, 1996, 1999, 2004, 2016' },
  { id: 4, name: 'League Cup', count: 6, icon: 'award', description: 'Six League Cup wins cementing United dominance in cup competitions.', years: '1992, 2006, 2009, 2010, 2017, 2023' },
  { id: 5, name: 'UEFA Europa League', count: 1, icon: 'trophy', description: 'Europa League glory under Jose Mourinho in 2017.', years: '2017' },
  { id: 6, name: 'FIFA Club World Cup', count: 1, icon: 'globe', description: 'World champions in 2008 after winning the Champions League.', years: '2008' }
];

const fallbackDressingRoom = [
  { id: 1, player: 'Marcus Rashford', number: 10, position: 'Forward', nationality: 'England', locker: 'Locker 10' },
  { id: 2, player: 'Bruno Fernandes', number: 8, position: 'Midfielder', nationality: 'Portugal', locker: 'Locker 8' },
  { id: 3, player: 'Rasmus Hojlund', number: 11, position: 'Forward', nationality: 'Denmark', locker: 'Locker 11' },
  { id: 4, player: 'Kobbie Mainoo', number: 37, position: 'Midfielder', nationality: 'England', locker: 'Locker 37' },
  { id: 5, player: 'Andre Onana', number: 24, position: 'Goalkeeper', nationality: 'Cameroon', locker: 'Locker 24' },
  { id: 6, player: 'Lisandro Martinez', number: 6, position: 'Defender', nationality: 'Argentina', locker: 'Locker 6' }
];

const getTrophyIcon = (icon) => {
  if (React.isValidElement(icon)) return icon;

  const iconMap = {
    trophy: <FaTrophy />,
    star: <FaStar />,
    medal: <FaMedal />,
    award: <FaAward />,
    globe: <FaGlobeAmericas />,
    '🏆': <FaTrophy />,
    '⭐': <FaStar />,
    '🥇': <FaMedal />,
    '🏅': <FaAward />,
    '🌟': <FaTrophy />,
    '🌍': <FaGlobeAmericas />
  };

  return iconMap[icon] || <FaTrophy />;
};

const Museum = () => {
  const [trophies, setTrophies] = useState(fallbackTrophies);
  const [dressingRoom, setDressingRoom] = useState(fallbackDressingRoom);
  const [activeTab, setActiveTab] = useState('trophies');
  const { addToCart } = useCart();
  const [toast, setToast] = useState(null);
  const [showTourChart, setShowTourChart] = useState(false);
  const navigate = useNavigate();

  const handleBookTour = () => setShowTourChart(true);

  const handleConfirmBooking = () => {
    addToCart({ id: 'TOUR-1', name: 'Stadium Tour', category: 'Experience', price: 25.00, type: 'tour' });
    setToast('Stadium Tour added. Proceeding to checkout...');
    setShowTourChart(false);
    setTimeout(() => {
      setToast(null);
      navigate('/checkout');
    }, 1500);
  };

  useEffect(() => {
    const iconMap = {
      '🏆': <FaTrophy />,
      '⭐': <FaStar />,
      '🥇': <FaMedal />,
      '🏅': <FaAward />,
      '🌟': <FaTrophy />,
      '🌍': <FaGlobeAmericas />
    };

    fetch('/api/museum/trophies')
      .then(res => res.json())
      .then(data => {
        if (!Array.isArray(data)) return;
        setTrophies(data.map(t => ({ ...t, icon: iconMap[t.icon] || <FaTrophy /> })));
      })
      .catch(err => console.error('Error fetching trophies:', err));

    fetch('/api/museum/dressing-room')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setDressingRoom(data);
      })
      .catch(err => console.error('Error fetching dressing room:', err));
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } }
  };

  return (
    <div className="museum-page">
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
      
      <AnimatePresence>
        {showTourChart && (
          <motion.div 
            className="tour-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div 
              className="tour-modal-premium"
              initial={{ scale: 0.9, y: 50, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 50, opacity: 0 }}
            >
              <button className="close-tour" onClick={() => setShowTourChart(false)}><FaTimes /></button>
              
              <div className="tour-modal-left">
                <div className="tour-img-decor">
                  <img src="https://images.unsplash.com/photo-1522770179533-24471fcdba45?q=80&w=1000" alt="Stadium" />
                </div>
              </div>

              <div className="tour-modal-right">
                <span className="label">EXCLUSIVE EXPERIENCE</span>
                <h2>STADIUM TOUR</h2>
                <p className="tour-subtitle">A 90-minute journey through the heart of Old Trafford.</p>
                
                <div className="tour-timeline-premium">
                  {[
                    { title: 'Historical Museum', desc: 'Journey through 140+ years of glory.' },
                    { title: 'The Dressing Room', desc: 'Sit in the seats of the elite.' },
                    { title: 'The Tunnel Walk', desc: 'Feel the roar of the Theater of Dreams.' },
                    { title: 'Pitchside Access', desc: 'Stand on the hallowed turf.' }
                  ].map((step, i) => (
                    <div key={i} className="tour-step-p">
                      <div className="step-circle">{i + 1}</div>
                      <div className="step-info">
                        <h4>{step.title}</h4>
                        <p>{step.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="tour-footer">
                  <div className="tour-price">
                    <span>PRICE</span>
                    <h3>£25.00</h3>
                  </div>
                  <button className="btn-premium" onClick={handleConfirmBooking}>
                    <span>RESERVE TOUR</span>
                    <FaChevronRight />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="page-hero museum-hero">
        <div className="page-hero-overlay"></div>
        <div className="page-hero-content container">
          <motion.span 
            className="label"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            HISTORY & HERITAGE
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            TROPHY HALL <span>& LEGENDS</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            Experience the unprecedented legacy of the world's most iconic football club.
          </motion.p>
        </div>
      </div>

      <section className="section museum-main">
        <div className="container">
          <div className="museum-nav">
            <button 
              className={`m-nav-btn ${activeTab === 'trophies' ? 'active' : ''}`}
              onClick={() => setActiveTab('trophies')}
            >
              <FaTrophy /> <span>TROPHY ROOM</span>
            </button>
            <button 
              className={`m-nav-btn ${activeTab === 'dressing' ? 'active' : ''}`}
              onClick={() => setActiveTab('dressing')}
            >
              <FaTshirt /> <span>DRESSING ROOM</span>
            </button>
          </div>

          <motion.div 
            className="museum-view"
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            {activeTab === 'trophies' ? (
              <motion.div 
                className="trophy-grid-premium"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
              >
                {trophies.map(trophy => (
                  <motion.div key={trophy.id} className="trophy-card-p" variants={itemVariants}>
                    <div className="t-icon-box">{getTrophyIcon(trophy.icon)}</div>
                    <div className="t-count">{trophy.count}</div>
                    <h3>{trophy.name}</h3>
                    <p>{trophy.description}</p>
                    <div className="t-years">{trophy.years}</div>
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              <div className="dressing-room-premium">
                <div className="dr-header">
                  <span className="label">FIRST TEAM INNER SANCTUM</span>
                  <h2>THE DRESSING ROOM</h2>
                  <p>A rare look into where legends prepare for battle.</p>
                </div>

                <motion.div 
                  className="locker-grid-premium"
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                >
                  {dressingRoom.map(item => (
                    <motion.div key={item.id} className="locker-card-p" variants={itemVariants}>
                      <div className="l-number">{item.number}</div>
                      <div className="l-pos">{item.position}</div>
                      <h3>{item.player}</h3>
                      <div className="l-nationality">{item.nationality}</div>
                      <div className="l-footer">{item.locker}</div>
                      <FaTshirt className="l-decor" />
                    </motion.div>
                  ))}
                </motion.div>
              </div>
            )}
          </motion.div>
        </div>
      </section>

      <section className="section museum-cta">
        <div className="container">
          <div className="cta-premium-card">
            <div className="cta-content">
              <span className="label">GO BEHIND THE SCENES</span>
              <h2>WALK IN THEIR FOOTSTEPS</h2>
              <p>Book your stadium tour today and experience the magic of the Theatre of Dreams firsthand.</p>
              <div className="cta-actions">
                 <div className="cta-feat"><FaMapMarkerAlt /> SIR MATT BUSBY WAY</div>
                 <div className="cta-feat"><FaHistory /> 90 MIN TOUR</div>
                 <div className="cta-feat"><FaWalking /> GUIDED EXPERIENCE</div>
              </div>
            </div>
            <button className="btn-premium" onClick={handleBookTour}>
              <span>BOOK TOUR NOW</span>
              <FaChevronRight />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Museum;
