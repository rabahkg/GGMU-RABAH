import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { FaTrophy, FaStar, FaCalendarAlt, FaTicketAlt, FaShoppingCart, FaMapMarkerAlt, FaMicrophoneAlt, FaTools, FaUsers, FaArrowRight, FaChevronLeft, FaChevronRight, FaPlay, FaShieldAlt, FaExternalLinkAlt } from 'react-icons/fa'
import './Home.css'

const stats = [
  { value: '75,635', label: 'Capacity', icon: <FaUsers /> },
  { value: '20', label: 'League Titles', icon: <FaTrophy /> },
  { value: '3', label: 'European Cups', icon: <FaStar /> },
  { value: '1878', label: 'Founded', icon: <FaCalendarAlt /> },
]

const historySlides = [
  { img: '/bg.jpeg', title: 'The Legends', year: 'ALL TIME', desc: 'The squads that defined decades of excellence and brought silverware to the Theatre of Dreams.' },
  { img: '/1999.jpg', title: 'The 1999 Treble', year: '1999', desc: 'The iconic season where United conquered England and Europe in a single dramatic campaign.' },
  { img: '/streetford.jpg', title: 'The Stretford End', year: 'SINCE 1910', desc: 'The heartbeat of Old Trafford, home to the most passionate fans in the history of the game.' },
  { img: '/trable.jpg', title: 'European Glory', year: '2008', desc: 'Relive the rainy night in Moscow where the Red Devils reached the pinnacle of European football once again.' },
]

const features = [
  { icon: <FaTicketAlt />, title: 'Match Tickets', desc: 'Secure your place in history.', link: '/tickets' },
  { icon: <FaTrophy />, title: 'Museum & Tour', desc: 'Walk the halls of legends.', link: '/museum' },
  { icon: <FaShoppingCart />, title: 'Megastore', desc: 'Wear the colors of glory.', link: '/store' },
]

const Home = () => {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [showPortfolio, setShowPortfolio] = useState(false)

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % historySlides.length)
  const prevSlide = () => setCurrentSlide((prev) => (prev === 0 ? historySlides.length - 1 : prev - 1))

  useEffect(() => {
    const timer = setInterval(nextSlide, 8000)
    return () => clearInterval(timer)
  }, [])

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.2, delayChildren: 0.3 } }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
  }

  return (
    <motion.div 
      className="home"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      {/* ── HERO SECTION ── */}
      <section className="hero">
        <div className="hero-bg" style={{ backgroundImage: 'url(/premium_stadium.png)' }} />
        <div className="hero-overlay" />
        <div className="container hero-inner">
          <motion.div className="hero-text" variants={itemVariants}>
            <div className="hero-badge-modern">
              <span className="dot"></span> MUFC · OFFICIAL EXPERIENCE
            </div>
            <h1 className="hero-title-aesthetic">
              BEYOND<br/><span>FOOTBALL</span>
            </h1>
            <p className="hero-desc">Enter the Theatre of Dreams. A sanctuary of history, a stage for legends, and a home for the world's most passionate family.</p>
            <div className="hero-btns">
              <Link to="/tickets" className="btn-premium">
                <span>RESERVE TICKETS</span>
                <FaArrowRight />
              </Link>
              <Link to="/museum" className="btn-premium btn-ghost">
                <span>VIEW HISTORY</span>
              </Link>
            </div>
          </motion.div>

          <motion.div 
            className="hero-player" 
            variants={itemVariants}
            whileHover={{ scale: 1.02 }}
            onClick={() => setShowPortfolio(true)}
          >
            <div className="player-frame">
              <img src="/featured.jpg" alt="Featured Player" />
              <div className="player-tag">
                <span className="tag-header">ELITE TALENT</span>
                <span className="tag-name">RABAHKG 10</span>
                <div className="tag-stats">
                  <span>99 PAC</span>
                  <span>99 SHO</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── STATS BAR ── */}
      <motion.section className="stats-bar" variants={itemVariants}>
        <div className="container">
          <div className="stats-row">
            {stats.map((s, i) => (
              <div key={s.label} className="stat-item">
                <span className="stat-icon-s">{s.icon}</span>
                <div className="stat-info-s">
                  <h3>{s.value}</h3>
                  <p>{s.label}</p>
                </div>
                {i < stats.length - 1 && <div className="stat-divider"></div>}
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* ── FEATURES GRID ── */}
      <section className="features-section section">
        <div className="container">
          <div className="section-header-aesthetic">
            <span className="label">OFFICIAL SERVICES</span>
            <h2>THE UNITED EXPERIENCE</h2>
          </div>
          <div className="features-row">
            {features.map((f, idx) => (
              <motion.div key={f.title} variants={itemVariants} custom={idx}>
                <Link to={f.link} className="feature-box">
                  <div className="fb-bg" />
                  <div className="fb-content">
                    <div className="fb-icon">{f.icon}</div>
                    <h3>{f.title}</h3>
                    <p>{f.desc}</p>
                    <div className="fb-footer">
                      <span className="explore-text">EXPLORE</span>
                      <FaArrowRight />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HISTORY CAROUSEL ── */}
      <section className="history-carousel-section section">
        <div className="container">
          <div className="aesthetic-carousel">
            <AnimatePresence mode='wait'>
              <motion.div 
                key={currentSlide}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.6 }}
                className="carousel-main"
              >
                <img src={historySlides[currentSlide].img} alt={historySlides[currentSlide].title} className="slide-bg" />
                <div className="slide-overlay-a" />
                <div className="slide-caption">
                  <span className="s-year">{historySlides[currentSlide].year}</span>
                  <h3>{historySlides[currentSlide].title}</h3>
                  <p>{historySlides[currentSlide].desc}</p>
                  <div className="carousel-nav-btns">
                    <button onClick={prevSlide} className="nav-prev"><FaChevronLeft /></button>
                    <div className="nav-dots">
                      {historySlides.map((_, i) => (
                        <span key={i} className={`dot ${i === currentSlide ? 'active' : ''}`} onClick={() => setCurrentSlide(i)} />
                      ))}
                    </div>
                    <button onClick={nextSlide} className="nav-next"><FaChevronRight /></button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* ── PORTFOLIO OVERLAY ── */}
      <AnimatePresence>
        {showPortfolio && (
          <motion.div 
            className="portfolio-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowPortfolio(false)}
          >
            <motion.div 
              className="portfolio-letter"
              initial={{ scale: 0.9, y: 50, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 50, opacity: 0 }}
              onClick={e => e.stopPropagation()}
            >
              <button className="close-letter" onClick={() => setShowPortfolio(false)}>×</button>
              <div className="letter-grid">
                <div className="letter-portrait">
                  <img src="/featured.jpg" alt="Featured Portrait" />
                </div>
                <div className="letter-content">
                  <div className="letter-header">
                    <span className="letter-stamp">VERIFIED ELITE</span>
                    <h3>BORN IN KERALA. MADE IN OLD TRAFFORD.</h3>
                  </div>
                  <div className="letter-body-scroll">
                    <p className="letter-date">May 2026</p>
                    <p>To the Red Devils Family,</p>
                    <p>Every journey begins with a single step. For me, that step was on the football fields of <strong>Kasaragod, Kerala</strong>. I carried the passion of my hometown across oceans to reach the Theatre of Dreams.</p>
                    <p>Being a part of this historic club is the greatest honor of my life. I play with the spirit of India and the determination of Manchester.</p>
                    <p>Together, we chase glory. Together, we are United.</p>
                    <div className="letter-signature">
                      <span className="sig-text">Rabah KG</span>
                      <span className="sig-no">№ 10</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── STADIUM HIGHLIGHT ── */}
      <section className="stadium-aesthetic section">
        <div className="container stadium-wrap">
          <motion.div className="stadium-info-a" variants={itemVariants}>
            <span className="label">THE SACRED GROUNDS</span>
            <h2>OLD TRAFFORD</h2>
            <p>Step inside the largest club stadium in the UK. Discover the magic of the pitch, the historic dressing rooms, and the iconic players' tunnel.</p>
            <div className="stadium-stats-a">
               <div className="s-stat"><FaMapMarkerAlt /> <span>SIR MATT BUSBY WAY</span></div>
               <div className="s-stat"><FaUsers /> <span>74,310 SEATS</span></div>
               <div className="s-stat"><FaShieldAlt /> <span>EST 1910</span></div>
            </div>
            <Link to="/museum" className="btn-premium mt-10">
              <span>BOOK A TOUR</span>
              <FaExternalLinkAlt />
            </Link>
          </motion.div>
          <div className="stadium-graphic">
             <div className="pitch-outline">
                <div className="pitch-center" />
                <div className="pitch-stand label-n">NORTH STAND</div>
                <div className="pitch-stand label-s">STRETFORD END</div>
                <div className="pitch-stand label-e">EAST STAND</div>
                <div className="pitch-stand label-w">SIR ALEX STAND</div>
             </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER QUOTE ── */}
      <section className="quote-a section">
        <div className="container">
          <motion.div className="quote-box-a" variants={itemVariants}>
            <div className="quote-icon">"</div>
            <p>Manchester United is not just a football club, it's a way of life.</p>
            <span className="author">— Sir Matt Busby —</span>
          </motion.div>
        </div>
      </section>
    </motion.div>
  )
}

export default Home
