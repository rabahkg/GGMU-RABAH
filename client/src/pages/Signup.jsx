import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { FaUser, FaLock, FaEnvelope, FaArrowRight, FaHome, FaShieldAlt } from 'react-icons/fa';
import './Signup.css';

const Signup = () => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [otp, setOtp] = useState('');
  const [showOTP, setShowOTP] = useState(false);
  const [userId, setUserId] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const { register, verifyLoginOTP, resendOTP } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let interval;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);

  const handleResend = async () => {
    if (resendTimer > 0) return;
    try {
      await resendOTP(userId);
      setResendTimer(30);
    } catch (err) {
      setErrors({ otp: 'Failed to resend OTP' });
    }
  };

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
    if (showOTP) {
        if (!otp || otp.length < 6) {
            setErrors({ otp: 'Please enter valid 6-digit OTP' });
            return;
        }
        setLoading(true);
        try {
            await verifyLoginOTP(userId, otp);
            navigate('/');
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
      const response = await register(formData.name, formData.email, formData.password);
      if (response && response.requireOTP) {
          setShowOTP(true);
          setUserId(response.userId);
      } else {
          navigate('/');
      }
    } catch (err) {
      setErrors({ server: typeof err === 'string' ? err : 'Check database connection on port 5000' });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
  };

  return (
    <div className="login-page-premium">
      <div className="login-bg-overlay"></div>
      
      <motion.div 
        className="login-container-p"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="login-card-p">
          <div className="login-sidebar">
             <div className="sidebar-logo">
                <img src="https://upload.wikimedia.org/wikipedia/en/7/7a/Manchester_United_FC_crest.svg" alt="MUFC" />
             </div>
             <div className="sidebar-content">
                <h2>BECOME A RED</h2>
                <p>Join the global community of Manchester United fans. Unlock exclusive access and matchday perks.</p>
             </div>
             <div className="sidebar-footer">
                <span>UNITED.IDENTITY</span>
             </div>
          </div>

          <div className="login-main">
            <div className="login-header-p">
               <span className="p-label">MEMBERSHIP</span>
               <h1>{showOTP ? 'VERIFY EMAIL' : 'CREATE ACCOUNT'}</h1>
               <p>{showOTP ? 'We have sent a code to your inbox.' : 'Start your journey at the Theatre of Dreams.'}</p>
            </div>

            <form onSubmit={handleSubmit} className="p-form" autoComplete="off">
              {errors.server && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-alert error">{errors.server}</motion.div>}
              
              <AnimatePresence mode='wait'>
                {!showOTP ? (
                  <motion.div 
                    key="reg-fields"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                  >
                    <div className={`p-field ${errors.name ? 'error' : ''}`}>
                      <label><FaUser /> FULL NAME</label>
                      <input type="text" name="name" placeholder="Full Name" value={formData.name} onChange={handleChange} autoComplete="off" />
                      {errors.name && <span className="p-error-hint">{errors.name}</span>}
                    </div>

                    <div className={`p-field ${errors.email ? 'error' : ''}`}>
                      <label><FaEnvelope /> EMAIL ADDRESS</label>
                      <input type="email" name="email" placeholder="Email Address" value={formData.email} onChange={handleChange} autoComplete="off" />
                      {errors.email && <span className="p-error-hint">{errors.email}</span>}
                    </div>

                    <div className={`p-field ${errors.password ? 'error' : ''}`}>
                      <label><FaLock /> CREATE PASSWORD</label>
                      <input type="password" name="password" placeholder="Password" value={formData.password} onChange={handleChange} autoComplete="new-password" />
                      {errors.password && <span className="p-error-hint">{errors.password}</span>}
                    </div>
                  </motion.div>
                ) : (
                  <motion.div 
                    key="otp-fields"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                  >
                    <div className={`p-field ${errors.otp ? 'error' : ''}`}>
                      <label><FaShieldAlt /> VERIFICATION CODE</label>
                      <input 
                        type="text" 
                        name="otp" 
                        autoComplete="one-time-code"
                        value={otp} 
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g,''))} 
                        maxLength="6"
                        className="otp-input-p"
                      />
                      {errors.otp && <span className="p-error-hint">{errors.otp}</span>}
                      <p className="p-hint">Check your email <strong>{formData.email}</strong> for the code.</p>
                      
                      <div className="resend-container-p">
                        <button 
                          type="button" 
                          className="resend-btn-p" 
                          disabled={resendTimer > 0} 
                          onClick={handleResend}
                        >
                          {resendTimer > 0 ? `RESEND IN ${resendTimer}S` : 'RESEND CODE'}
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="p-form-actions">
                <button type="submit" className="btn-premium btn-w-full" disabled={loading}>
                  <span>{loading ? 'PROCESSING...' : showOTP ? 'VERIFY & JOIN' : 'JOIN THE CLUB'}</span>
                  {!loading && <FaArrowRight />}
                </button>
              </div>
            </form>

            <div className="p-login-footer">
              <p>Already a member? <Link to="/login">SIGN IN HERE</Link></p>
              <div className="p-footer-links">
                <Link to="/" className="p-home-link"><FaHome /> BACK TO HOME</Link>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Signup;
