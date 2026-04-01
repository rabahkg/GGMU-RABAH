import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FaTrophy, FaStar, FaCalendarAlt, FaTicketAlt, FaShoppingCart, FaMapMarkerAlt, FaMicrophoneAlt, FaTools, FaUsers, FaArrowRight, FaChevronLeft, FaChevronRight, FaPlay } from 'react-icons/fa'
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
  { icon: <FaTicketAlt />, title: 'Match Tickets', desc: 'Official home match tickets of MUFC.', link: '/tickets' },
  { icon: <FaTrophy />, title: 'Trophy Hall', desc: 'Explore the legendary museum.', link: '/museum' },
  { icon: <FaShoppingCart />, title: 'Official Store', desc: 'Shop exclusive fan gear.', link: '/store' },
]

const Home = () => {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [showPortfolio, setShowPortfolio] = useState(false)

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % historySlides.length)
  const prevSlide = () => setCurrentSlide((prev) => (prev === 0 ? historySlides.length - 1 : prev - 1))

  useEffect(() => {
    const timer = setInterval(nextSlide, 5000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="home">
      {/* ── HERO ── */}
      <section className="hero">
        <div className="hero-bg" />
        <div className="hero-overlay" />
        <div className="container hero-inner">
          <div className="hero-text">
            <div className="hero-badge-modern">MUFC · THEATRE OF DREAMS</div>
            <h1 className="hero-title-aesthetic">
              GLORY GLORY<br/><span>MAN UNITED</span>
            </h1>
            <p className="hero-desc">Experience the prestige of one of the world's most legendary football clubs in the heart of Manchester.</p>
            <div className="hero-btns">
              <Link to="/tickets" className="btn btn-classic-modern btn-red">Book Tickets</Link>
              <Link to="/museum"  className="btn btn-classic-modern btn-outline">Explore History</Link>
            </div>
          </div>
          <div className="hero-player" onClick={() => setShowPortfolio(true)}>
            <div className="player-frame">
              <img src="/featured.jpg" alt="Featured Player" />
              <div className="player-tag">
                <span className="tag-header">FEATURED PLAYER</span>
                <span className="tag-name">RABAHKG 10</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {showPortfolio && (
        <div className="portfolio-overlay" onClick={() => setShowPortfolio(false)}>
          <div className="portfolio-letter" onClick={e => e.stopPropagation()}>
            <button className="close-letter" onClick={() => setShowPortfolio(false)}>×</button>
            <div className="letter-grid">
              <div className="letter-portrait">
                <img src="/featured.jpg" alt="Featured Portrait" />
              </div>
              <div className="letter-content">
                <div className="letter-header">
                  <span className="letter-stamp">OFFICIAL</span>
                  <h3>BORN IN KERALA. MADE IN OLD TRAFFORD.</h3>
                </div>
                <div className="letter-body">
                  <p className="letter-date">August 2024</p>
                  <p>To the Red Devils Family,</p>
                  <p>They say dreams start small. For me, they started in the vibrant streets of <strong>Kasaragod, Kerala</strong>. From the football-crazed coast of Northern Kerala to the hallowed turf of the Theatre of Dreams, the journey has been nothing short of a miracle.</p>
                  <p>Being a <strong>Big Player</strong> at a club like Manchester United isn't just about the grit of my hometown and the passion of millions back in India. I carry Kerala's spirit in every sprint, every tackle, and every strike.</p>
                  <p>I am not just playing for myself; I am playing for every kid in Kasaragod who believes they can reach the stars. The journey has just begun.</p>
                  <p>Glory Glory Man United.</p>
                  <div className="letter-signature">
                    <span className="sig-text">Rabah KG</span>
                    <span className="sig-no">№ 10</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── STATS BAR ── */}
      <section className="stats-bar">
        <div className="container">
          <div className="stats-row">
            {stats.map(s => (
              <div key={s.label} className="stat-item">
                <span className="stat-icon-s">{s.icon}</span>
                <div className="stat-info-s">
                  <h3>{s.value}</h3>
                  <p>{s.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CLASSIC CAROUSEL ── */}
      <section className="history-carousel-section section">
        <div className="container">
          <div className="section-header-aesthetic">
            <span className="label">Heritage</span>
            <h2>LEGENDARY MOMENTS</h2>
          </div>
          <div className="aesthetic-carousel">
            <div className="carousel-main">
              <img src={historySlides[currentSlide].img} alt={historySlides[currentSlide].title} className="slide-bg" />
              <div className="slide-overlay-a" />
              <div className="slide-caption">
                <span className="s-year">{historySlides[currentSlide].year}</span>
                <h3>{historySlides[currentSlide].title}</h3>
                <p>{historySlides[currentSlide].desc}</p>
                <div className="carousel-nav-btns">
                   <button onClick={prevSlide}><FaChevronLeft /></button>
                   <button onClick={nextSlide}><FaChevronRight /></button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FEATURES GRID ── */}
      <section className="features-section section-sm">
        <div className="container">
          <div className="features-row">
            {features.map(f => (
              <Link to={f.link} key={f.title} className="feature-box">
                <div className="fb-icon">{f.icon}</div>
                <div className="fb-text">
                  <h3>{f.title}</h3>
                  <p>{f.desc}</p>
                </div>
                <div className="fb-arrow"><FaArrowRight /></div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── STADIUM HIGHLIGHT ── */}
      <section className="stadium-aesthetic section">
        <div className="container stadium-wrap">
          <div className="stadium-info-a">
            <span className="label">The Grounds</span>
            <h2>OLD TRAFFORD</h2>
            <p>Step inside the largest club stadium in the UK. Discover the magic of the pitch, the dressing room, and the players' tunnel.</p>
            <div className="stadium-stats-a">
               <div className="s-stat"><FaMapMarkerAlt /> <span>M16 0RA</span></div>
               <div className="s-stat"><FaTools /> <span>Opened 1910</span></div>
               <div className="s-stat"><FaUsers /> <span>75K+ Capacity</span></div>
            </div>
            <Link to="/museum" className="btn btn-classic-modern btn-gold">Take The Tour</Link>
          </div>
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

      {/* ── FINAL QUOTE ── */}
      <section className="quote-a section-sm">
        <div className="container">
          <div className="quote-box-a">
            <p>"Manchester United is not just a football club, it's a way of life."</p>
            <span>— Sir Matt Busby —</span>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home
