import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaShieldAlt, FaLock } from 'react-icons/fa';
import { motion } from 'framer-motion';
import './AdminLogin.css';

const AdminLogin = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { adminLogin } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      setErrors({ server: 'VALIDATION_FAILED: STAFF_ID_REQUIRED' });
      return;
    }
    setLoading(true);
    try {
      await adminLogin(formData.email, formData.password);
      navigate('/admin/dashboard'); 
    } catch (err) {
      setErrors({ server: typeof err === 'string' ? err : 'ACCESS_DENIED: UNAUTHORIZED' });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  return (
    <div className="admin-portal-premium">
      <div className="admin-bg-overlay"></div>
      <div className="admin-mesh"></div>
      
      <motion.div 
        className="admin-container-p"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="admin-card-p">
          <div className="admin-header-icon">
            <FaShieldAlt />
          </div>
          <h1>STAFF ACCESS</h1>
          <p>Manchester United Administrative Command Portal</p>

          <form onSubmit={handleSubmit} className="admin-form-p" autoComplete="off">
            {errors.server && <div className="admin-alert-p">{errors.server}</div>}
            
            <div className="admin-field-p">
              <label>STAFF IDENTIFIER</label>
              <input 
                type="text" 
                name="email" 
                value={formData.email} 
                onChange={handleChange} 
                placeholder="Staff ID (e.g. 799401)" 
                autoComplete="off"
              />
            </div>

            <div className="admin-field-p">
              <label>SECURITY ACCESS CODE</label>
              <input 
                type="password" 
                name="password" 
                value={formData.password} 
                onChange={handleChange} 
                placeholder="••••••••" 
                autoComplete="new-password"
              />
            </div>

            <button type="submit" className="admin-btn-p" disabled={loading}>
              <FaLock /> <span>{loading ? 'AUTHENTICATING...' : 'UNLOCK PORTAL'}</span>
            </button>
          </form>

          <div className="admin-footer-p">
            <span onClick={() => navigate('/login')}>RETURN TO FAN PORTAL</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default AdminLogin;
