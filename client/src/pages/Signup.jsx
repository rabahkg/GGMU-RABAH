import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaUser, FaLock, FaEnvelope, FaArrowRight, FaHome } from 'react-icons/fa';
import './Login.css';

const Signup = () => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const validateForm = () => {
    let newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Full Name is required';
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 4) {
      newErrors.password = 'Password must be at least 4 characters';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setLoading(true);
    try {
      await register(formData.name, formData.email, formData.password);
      // Since I enabled auto-verification, they can go login now
      navigate('/login', { state: { message: 'Registration successful! Please sign in.' } });
    } catch (err) {
      setErrors({ server: typeof err === 'string' ? err : 'Registration failed' });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
  };

  return (
    <div className="login-page clean-login">
      <div className="container-narrow">
        <div className="login-card animate-fade-in">
          <div className="login-header">
             <div className="login-logo clickable" onClick={() => navigate('/')}>
                <img src="https://upload.wikimedia.org/wikipedia/en/7/7a/Manchester_United_FC_crest.svg" alt="MUFC" />
             </div>
             <h2>JOIN THE RED DEVILS</h2>
             <p>Create your official fan account today</p>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            {errors.server && <div className="alert error-alert">{errors.server}</div>}
            
            <div className={`form-field ${errors.name ? 'error' : ''}`}>
               <label><FaUser /> Full Name</label>
               <div className="input-wrapper">
                  <input type="text" name="name" placeholder="Enter your full name" value={formData.name} onChange={handleChange} />
               </div>
               {errors.name && <span className="error-text">{errors.name}</span>}
            </div>

            <div className={`form-field ${errors.email ? 'error' : ''}`}>
              <label><FaEnvelope /> Email Address</label>
              <div className="input-wrapper">
                <input type="email" name="email" placeholder="fan@mufc.com" value={formData.email} onChange={handleChange} />
              </div>
              {errors.email && <span className="error-text">{errors.email}</span>}
            </div>

            <div className={`form-field ${errors.password ? 'error' : ''}`}>
              <label><FaLock /> Create Password</label>
              <div className="input-wrapper">
                <input type="password" name="password" placeholder="Min 4 characters" value={formData.password} onChange={handleChange} />
              </div>
              {errors.password && <span className="error-text">{errors.password}</span>}
            </div>

            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? 'Creating Account...' : <>Join Now <FaArrowRight /></>}
            </button>
          </form>

          <div className="login-footer">
            <p>Already a member? <Link to="/login">Sign in here</Link></p>
            <Link to="/" className="back-home-link"><FaHome /> Back to Old Trafford</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
