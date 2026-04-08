const express = require('express');
const { register, login, verifyOTP, adminLogin } = require('../controllers/authController');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/verify-otp', verifyOTP);
router.post('/admin-login', adminLogin);

module.exports = router;
