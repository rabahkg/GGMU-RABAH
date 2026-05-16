const express = require('express');
const { register, login, verifyOTP, resendOTP, adminLogin } = require('../controllers/authController');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/verify-otp', verifyOTP);
router.post('/resend-otp', resendOTP);
router.post('/admin-login', adminLogin);

module.exports = router;
