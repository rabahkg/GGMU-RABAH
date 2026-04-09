import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaLock, FaEnvelope, FaArrowRight, FaHome, FaShieldAlt } from 'react-icons/fa';
import './Login.css';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [otp, setOtp] = useState('');
  const [showOTP, setShowOTP] = useState(false);
  const [userId, setUserId] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { login, verifyLoginOTP } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const validateForm = () => {
    let newErrors = {};
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }
    if (!formData.password) {
      newErrors.password = 'Password is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    
    if (showOTP) {
        if (!otp || otp.length < 6) {
            setErrors({ otp: 'Please enter valid 6-digit OTP' });
            return;
        }
        setLoading(true);
        try {
            await verifyLoginOTP(userId, otp);
            const from = location.state?.from || '/';
            navigate(from);
        } catch (err) {
            setErrors({ otp: 'Invalid or expired OTP' });
        } finally {
            setLoading(false);
        }
        return;
    }

    if (!validateForm()) return;
    setLoading(true);
    try {
      const response = await login(formData.email, formData.password);
      if (response && response.requireOTP) {
          setShowOTP(true);
          setUserId(response.userId);
      } else {
          const from = location.state?.from || '/';
          navigate(from);
      }
    } catch (err) {
      setErrors({ server: typeof err === 'string' ? err : 'Authentication failed' });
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
          {location.state?.message && <div className="alert success-alert">{location.state.message}</div>}
          
          <div className="login-header">
             <div className="login-logo clickable" onClick={() => navigate('/')}>
                <img src="https://upload.wikimedia.org/wikipedia/en/7/7a/Manchester_United_FC_crest.svg" alt="MUFC" />
             </div>
             <h2>WELCOME BACK</h2>
             <p>Sign in to access your fan dashboard</p>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            {errors.server && <div className="alert error-alert">{errors.server}</div>}
            
            {!showOTP ? (
              <>
                <div className={`form-field ${errors.email ? 'error' : ''}`}>
                  <label><FaEnvelope /> Email Address</label>
                  <div className="input-wrapper">
                    <input type="email" name="email" placeholder="fan@mufc.com" value={formData.email} onChange={handleChange} autoComplete="email" />
                  </div>
                  {errors.email && <span className="error-text">{errors.email}</span>}
                </div>

                <div className={`form-field ${errors.password ? 'error' : ''}`}>
                  <label><FaLock /> Password</label>
                  <div className="input-wrapper">
                    <input type="password" name="password" placeholder="••••••••" value={formData.password} onChange={handleChange} autoComplete="current-password" />
                  </div>
                  {errors.password && <span className="error-text">{errors.password}</span>}
                </div>
              </>
            ) : (
                <div className={`form-field ${errors.otp ? 'error' : ''}`}>
                  <label><FaShieldAlt /> Enter 6-Digit Verification Code</label>
                  <div className="input-wrapper">
                    <input 
                      type="text" 
                      name="otp" 
                      placeholder="000000" 
                      value={otp} 
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g,''))} 
                      maxLength="6"
                      style={{ fontSize: '2rem', textAlign: 'center', letterSpacing: '8px' }}
                    />
                  </div>
                  {errors.otp && <span className="error-text">{errors.otp}</span>}
                  <p className="resend-text">Code sent to <strong>{formData.email}</strong></p>
                </div>
            )}

            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? 'Processing...' : showOTP ? 'Verify OTP' : <>Sign In <FaArrowRight /></>}
            </button>
          </form>

          <div className="login-footer">
            <p>Don't have an account? <Link to="/signup">Register here</Link></p>
            <div className="footer-links-row">
              <Link to="/admin/login" className="admin-link-small"><FaShieldAlt /> Staff Portal</Link>
              <Link to="/" className="back-home-link"><FaHome /> Home</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
