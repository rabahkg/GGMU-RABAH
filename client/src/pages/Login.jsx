import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { FaLock, FaEnvelope, FaArrowRight, FaHome, FaShieldAlt, FaChevronLeft } from 'react-icons/fa';
import './Login.css';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [otp, setOtp] = useState('');
  const [showOTP, setShowOTP] = useState(false);
  const [userId, setUserId] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const { login, verifyLoginOTP, resendOTP } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    let interval;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);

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

  const handleResend = async () => {
    if (resendTimer > 0) return;
    try {
      await resendOTP(userId);
      setResendTimer(30);
    } catch (err) {
      console.error(err);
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
                <h2>THE REDS</h2>
                <p>One love. One club. One community. Join the official Manchester United experience.</p>
             </div>
             <div className="sidebar-footer">
                <span>UNITED.OFFICIAL</span>
             </div>
          </div>

          <div className="login-main">
            <div className="login-header-p">
               <span className="p-label">AUTHENTICATION</span>
               <h1>{showOTP ? 'VERIFY ACCESS' : 'WELCOME BACK'}</h1>
               <p>{showOTP ? 'Security is our priority.' : 'Sign in to your official account.'}</p>
            </div>

            <form onSubmit={handleSubmit} className="p-form" autoComplete="off">
              {errors.server && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-alert error">{errors.server}</motion.div>}
              
              <AnimatePresence mode='wait'>
                {!showOTP ? (
                  <motion.div 
                    key="login-fields"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                  >
                    <div className={`p-field ${errors.email ? 'error' : ''}`}>
                      <label><FaEnvelope /> EMAIL ADDRESS</label>
                      <input type="email" name="email" placeholder="Email Address" value={formData.email} onChange={handleChange} autoComplete="off" />
                      {errors.email && <span className="p-error-hint">{errors.email}</span>}
                    </div>

                    <div className={`p-field ${errors.password ? 'error' : ''}`}>
                      <label><FaLock /> PASSWORD</label>
                      <div className="input-with-icon-right">
                        <input type={showPassword ? "text" : "password"} name="password" placeholder="Password" value={formData.password} onChange={handleChange} autoComplete="new-password" />
                        <button type="button" className="p-toggle-pwd" onClick={() => setShowPassword(!showPassword)}>
                          {showPassword ? 'HIDE' : 'SHOW'}
                        </button>
                      </div>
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
                      <p className="p-hint">Code sent to <strong>{formData.email}</strong></p>
                      <button 
                        type="button" 
                        className={`p-resend-link ${resendTimer > 0 ? 'disabled' : ''}`} 
                        onClick={handleResend}
                        disabled={resendTimer > 0}
                        style={{ 
                            background: 'none', 
                            border: 'none', 
                            color: resendTimer > 0 ? '#666' : '#DA291C', 
                            cursor: resendTimer > 0 ? 'not-allowed' : 'pointer', 
                            fontSize: '0.8rem', 
                            marginTop: '10px', 
                            textDecoration: 'underline' 
                        }}
                      >
                        {resendTimer > 0 ? `RESEND CODE IN ${resendTimer}s` : "DIDN'T RECEIVE CODE? RESEND"}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="p-form-actions">
                <button type="submit" className="btn-premium btn-w-full" disabled={loading}>
                  <span>{loading ? 'PROCESSING...' : showOTP ? 'VERIFY CODE' : 'SIGN IN'}</span>
                  {!loading && <FaArrowRight />}
                </button>
              </div>
            </form>

            <div className="p-login-footer">
              <p>Don't have an account? <Link to="/signup">CREATE ACCOUNT</Link></p>
              <div className="p-footer-links">
                <Link to="/admin/login" className="p-admin-link"><FaShieldAlt /> STAFF ACCESS</Link>
                <Link to="/" className="p-home-link"><FaHome /> BACK TO HOME</Link>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
