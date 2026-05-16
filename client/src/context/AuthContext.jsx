import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Use a robust baseURL with fallback
  const api = axios.create({
    baseURL: '/api'
  });

  useEffect(() => {
    const savedUser = localStorage.getItem('mufc_user');
    const savedToken = localStorage.getItem('mufc_token');
    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser));
      setToken(savedToken);
      api.defaults.headers.common['Authorization'] = `Bearer ${savedToken}`;
    }
    setLoading(false);
  }, []);

  const register = async (name, email, password) => {
    try {
      const res = await api.post('/auth/register', { name, email, password });
      return res.data;
    } catch (err) {
      console.error('Registration error:', err.response || err);
      const msg = err.response?.data?.message || err.message || 'Registration failed';
      toast.error(msg);
      throw msg;
    }
  };

  const login = async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      
      // Check for 2-Step OTP requirement
      if (res.data.requireOTP) {
        return res.data; // Return { requireOTP: true, userId: ... }
      }

      const { user: userData, token: jwtToken } = res.data;
      setUser(userData);
      setToken(jwtToken);
      localStorage.setItem('mufc_user', JSON.stringify(userData));
      localStorage.setItem('mufc_token', jwtToken);
      api.defaults.headers.common['Authorization'] = `Bearer ${jwtToken}`;
      toast.success(`Welcome back, ${userData.name}!`);
      return true;
    } catch (err) {
      console.error('Login error detail:', err);
      const msg = err.response?.data?.message || err.message || 'User Access Error: Check Server';
      toast.error(msg);
      throw msg;
    }
  };

  const verifyLoginOTP = async (userId, otp) => {
    try {
      const res = await api.post('/auth/verify-otp', { userId, otp });
      const { user: userData, token: jwtToken } = res.data;
      
      if (jwtToken) {
          setUser(userData);
          setToken(jwtToken);
          localStorage.setItem('mufc_user', JSON.stringify(userData));
          localStorage.setItem('mufc_token', jwtToken);
          api.defaults.headers.common['Authorization'] = `Bearer ${jwtToken}`;
          toast.success(`Verified! Welcome, ${userData.name}`);
          return true;
      }
      return false;
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid OTP Code';
      toast.error(msg);
      throw msg;
    }
  };

  const resendOTP = async (userId) => {
    try {
      const res = await api.post('/auth/resend-otp', { userId });
      toast.success(res.data.message);
      return true;
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to resend OTP';
      toast.error(msg);
      throw msg;
    }
  };

  const adminLogin = async (email, password) => {
    try {
      console.log('Sending admin login for:', email);
      const res = await api.post('/auth/admin-login', { email, password });
      const { user: userData, token: jwtToken } = res.data;
      setUser(userData);
      setToken(jwtToken);
      localStorage.setItem('mufc_user', JSON.stringify(userData));
      localStorage.setItem('mufc_token', jwtToken);
      api.defaults.headers.common['Authorization'] = `Bearer ${jwtToken}`;
      toast.success(`Admin Access Granted!`);
      return true;
    } catch (err) {
      console.error('Admin Login error:', err.response || err);
      const msg = err.response?.data?.message || 'Access Denied: Is Server running?';
      toast.error(msg);
      throw msg;
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('mufc_user');
    localStorage.removeItem('mufc_token');
    delete api.defaults.headers.common['Authorization'];
    toast.info('Logged out.');
  };

  return (
    <AuthContext.Provider value={{ user, token, register, login, verifyLoginOTP, resendOTP, adminLogin, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
