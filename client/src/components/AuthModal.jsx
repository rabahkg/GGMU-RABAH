import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import './AuthModal.css';

const AuthModal = ({ isOpen, onClose }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [showOtp, setShowOtp] = useState(false);
  const [userId, setUserId] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    otp: ''
  });

  const { login, register, verifyOTP } = useAuth();

  if (!isOpen) return null;

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (showOtp) {
        await verifyOTP(userId, formData.otp);
        toast.success('Account verified! Please login.');
        setShowOtp(false);
        setIsLogin(true);
        setFormData({...formData, password: '', otp: ''});
        return;
      }

      if (isLogin) {
        await login(formData.email, formData.password);
        onClose();
      } else {
        const res = await register(formData.name, formData.email, formData.password);
        toast.success(res.message);
        setUserId(res.userId);
        setShowOtp(true);
      }
    } catch (error) {
      toast.error(typeof error === 'string' ? error : 'Authentication failed');
    }
  };

  return (
    <div className="auth-modal-overlay">
      <div className="auth-modal">
        <button className="auth-close" onClick={onClose}>&times;</button>
        <h2>{showOtp ? 'Verify OTP' : isLogin ? 'Account Login' : 'Create Account'}</h2>
        
        <form onSubmit={handleSubmit} className="auth-form">
          {!isLogin && !showOtp && (
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" name="name" required value={formData.name} onChange={handleChange} placeholder="John Doe" />
            </div>
          )}
          
          {!showOtp && (
            <>
              <div className="form-group">
                <label>Email Address</label>
                <input type="email" name="email" required value={formData.email} onChange={handleChange} placeholder="fan@mufc.com" />
              </div>
              <div className="form-group">
                <label>Password</label>
                <input type="password" name="password" required minLength="6" value={formData.password} onChange={handleChange} placeholder="••••••••" />
              </div>
            </>
          )}

          {showOtp && (
            <div className="form-group">
              <label>Enter 6-digit OTP from Email</label>
              <input type="text" name="otp" required maxLength="6" value={formData.otp} onChange={handleChange} placeholder="123456" />
            </div>
          )}

          <button type="submit" className="btn btn-red btn-classic-modern auth-submit">
            {showOtp ? 'Verify Account' : isLogin ? 'Login to Portal' : 'Register Now'}
          </button>
        </form>

        {!showOtp && (
          <div className="auth-toggle">
            {isLogin ? (
              <p>New to United? <span onClick={() => setIsLogin(false)}>Sign Up</span></p>
            ) : (
              <p>Already have an account? <span onClick={() => setIsLogin(true)}>Login</span></p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthModal;
