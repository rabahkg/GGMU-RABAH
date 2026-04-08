import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaShieldAlt, FaLock, FaArrowRight, FaSignInAlt } from 'react-icons/fa';
import './Login.css';

const AdminLogin = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { adminLogin } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      setErrors({ server: 'Please provide admin access credentials' });
      return;
    }
    setLoading(true);
    try {
      await adminLogin(formData.email, formData.password);
      navigate('/admin/dashboard'); 
    } catch (err) {
      setErrors({ server: typeof err === 'string' ? err : 'Admin Access Denied' });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  return (
    <div className="login-page admin-portal">
      <div className="login-container">
        <div className="login-card admin-card animate-fade-in">
          <div className="login-header">
             <div className="admin-icon-box">
                <FaShieldAlt />
             </div>
             <h2>ADMIN ACCESS</h2>
             <p>Official Access Portal for Manchester United Staff</p>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            {errors.server && <div className="alert error-alert">{errors.server}</div>}
            
            <div className="form-field">
              <label>Staff ID / Login ID</label>
              <div className="input-wrapper">
                <input type="text" name="email" value={formData.email} onChange={handleChange} placeholder="e.g. 799401" />
              </div>
            </div>

            <div className="form-field">
              <label>Admin Access Code</label>
              <div className="input-wrapper">
                <input type="password" name="password" value={formData.password} onChange={handleChange} placeholder="••••••••" />
              </div>
            </div>

            <button type="submit" className="submit-btn admin-btn" disabled={loading}>
              <FaSignInAlt /> {loading ? 'Validating...' : 'Unlock Portal'}
            </button>
          </form>

          <div className="login-footer">
            <p className="clickable" style={{color: '#94a3b8'}} onClick={() => navigate('/login')}>Back to Fan Portal</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
