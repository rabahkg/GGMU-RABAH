import React, { useState, useEffect } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { FaShoppingCart, FaUserCircle, FaSignOutAlt, FaShieldAlt } from 'react-icons/fa'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import './Navbar.css'

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const { cartItems } = useCart()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => { setMenuOpen(false) }, [location])

  return (
    <header className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="top-bar">
        <div className="container top-bar-inner">
          <span className="motto">MUFC · Old Trafford — The Theatre of Dreams</span>
          <div className="top-bar-links">
            <span>Help</span>
            <span>Accessibility</span>
            <span>English</span>
          </div>
        </div>
      </div>
      <div className="container navbar-inner">
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <div className="logo-emblem">
            <img src="https://upload.wikimedia.org/wikipedia/en/7/7a/Manchester_United_FC_crest.svg" alt="Man Utd" className="logo-img" />
          </div>
          <div className="logo-text">
            <span className="logo-man">MANCHESTER</span>
            <span className="logo-united">UNITED</span>
          </div>
        </Link>

        {/* Nav Links */}
        <nav className={`navbar-links ${menuOpen ? 'open' : ''}`}>
          <NavLink to="/" end className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>Home</NavLink>
          <NavLink to="/tickets"  className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>Tickets</NavLink>
          <NavLink to="/museum"   className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>Museum</NavLink>
          <NavLink to="/store"    className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>Store</NavLink>
        </nav>

        {/* CTA */}
        <div className="navbar-cta">
          <div className="nav-actions">
            {/* Cart Icon */}
            <div 
              onClick={() => navigate('/checkout')} 
              className="action-icon cart-trigger" 
              title="Shopping Cart"
              style={{ cursor: 'pointer' }}
            >
              <div className="cart-icon-wrapper">
                <FaShoppingCart />
                {cartItems.length > 0 && <span className="cart-badge">{cartItems.length}</span>}
              </div>
              <span className="cart-label">BAG</span>
            </div>
            
            {/* User Icon / Profile */}
            {user ? (
              <div className="user-nav-group">
                <Link to="/history" className="action-icon profile-trigger" title="My History">
                  <FaUserCircle />
                  <span className="user-name-label">{user.name.split(' ')[0]}</span>
                </Link>
                {user.role === 'admin' && (
                  <Link to="/admin/dashboard" className="action-icon admin-trigger" title="Admin Panel">
                    <FaShieldAlt style={{color: '#fbbf24'}} />
                  </Link>
                )}
                <button className="action-icon logout-trigger" title="Logout" onClick={logout}>
                  <FaSignOutAlt />
                </button>
              </div>
            ) : (
              <Link to="/login" className="action-icon login-trigger" title="Sign In / Register">
                <FaUserCircle />
              </Link>
            )}
          </div>

          <Link to="/tickets" className="btn btn-red navbar-btn">Buy Tickets</Link>
          
          <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">
            <span className={menuOpen ? 'bar bar1 open' : 'bar bar1'}></span>
            <span className={menuOpen ? 'bar bar2 open' : 'bar bar2'}></span>
            <span className={menuOpen ? 'bar bar3 open' : 'bar bar3'}></span>
          </button>
        </div>
      </div>
    </header>
  )
}

export default Navbar
