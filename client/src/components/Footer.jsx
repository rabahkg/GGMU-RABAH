import React from 'react'
import { Link } from 'react-router-dom'
import { FaTwitter, FaFacebookF, FaInstagram, FaYoutube } from 'react-icons/fa'
import './Footer.css'

const Footer = () => (
  <footer className="footer">
    <div className="footer-glow" />
    <div className="container">
      <div className="footer-grid">
        {/* Brand */}
        <div className="footer-brand">
          <div className="footer-logo">
            <img src="https://upload.wikimedia.org/wikipedia/en/7/7a/Manchester_United_FC_crest.svg" alt="Man Utd" className="footer-logo-img" />
            <span className="fl-name">MANCHESTER<br/><strong>UNITED</strong></span>
          </div>
          <div className="footer-motto">MUFC · Old Trafford — The Theatre of Dreams</div>
          <p>The Theatre of Dreams. Old Trafford, Sir Matt Busby Way, Manchester M16 0RA.</p>
          <div className="footer-social">
            <a href="#" className="social-btn"><FaTwitter /></a>
            <a href="#" className="social-btn"><FaFacebookF /></a>
            <a href="#" className="social-btn"><FaInstagram /></a>
            <a href="#" className="social-btn"><FaYoutube /></a>
          </div>
        </div>

        {/* Links */}
        <div className="footer-col">
          <h4>Experience</h4>
          <ul>
            <li><Link to="/tickets">Match Tickets</Link></li>
            <li><Link to="/museum">Trophy Museum</Link></li>
            <li><Link to="/museum">Dressing Room Tour</Link></li>
            <li><Link to="/">Stadium Tour</Link></li>
          </ul>
        </div>
        <div className="footer-col">
          <h4>Club</h4>
          <ul>
            <li><a href="#">First Team</a></li>
            <li><a href="#">Academy</a></li>
            <li><a href="#">Women's Team</a></li>
            <li><a href="#">Club History</a></li>
          </ul>
        </div>
        <div className="footer-col">
          <h4>Shop</h4>
          <ul>
            <li><Link to="/store">Official Store</Link></li>
            <li><Link to="/store">Jerseys</Link></li>
            <li><Link to="/store">Accessories</Link></li>
            <li><Link to="/store">Kids Collection</Link></li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} Manchester United Football Club. All rights reserved.</p>
        <p>Glory Glory Man United 🔴</p>
      </div>
    </div>
  </footer>
)

export default Footer
