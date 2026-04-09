const User = require('../models/User');
const jwt = require('jsonwebtoken');
const sendEmail = require('../utils/email');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET || 'fallback_secret', {
        expiresIn: '30d'
    });
};

exports.register = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const userExists = await User.findOne({ email });

        if (userExists) {
            return res.status(400).json({ success: false, message: 'User already exists' });
        }

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const otpExpire = Date.now() + 10 * 60 * 1000;

        const user = await User.create({
            name: name.trim(),
            email: email.trim(),
            password,
            isVerified: true, // Enable instant login for development
            otp,
            otpExpire
        });

        try {
            await sendEmail({
                email: user.email,
                subject: 'MUFC Auth - Your OTP',
                message: `Your verification OTP is: ${otp}`
            });
        } catch (error) {
            console.error('Email failed');
        }

        res.status(201).json({ success: true, message: 'Registration successful! You can now login.', userId: user._id });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.verifyOTP = async (req, res) => {
    try {
        const { userId, otp } = req.body;
        const user = await User.findById(userId);

        if (!user || user.otp !== otp || user.otpExpire < Date.now()) {
            return res.status(400).json({ success: false, message: 'Invalid OTP' });
        }

        user.isVerified = true;
        user.otp = undefined;
        user.otpExpire = undefined;
        await user.save();

        const token = generateToken(user._id);
        res.status(200).json({ 
            success: true, 
            message: 'Verified', 
            token,
            user: { id: user._id, name: user.name, email: user.email, role: user.role }
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email }).select('+password');

        if (!user || !(await user.matchPassword(password))) {
            return res.status(401).json({ success: false, message: 'Invalid Credentials' });
        }

        // Generate Login OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        user.otp = otp;
        user.otpExpire = Date.now() + 10 * 60 * 1000; // 10 mins
        await user.save();

        // Send Email
        try {
            await sendEmail({
                email: user.email,
                subject: 'MUFC Login - Verification Code',
                html: `
                    <div style="background:#000; color:#fff; padding:40px; text-align:center; font-family:sans-serif;">
                        <h2 style="color:#dc2626;">United Secure Access</h2>
                        <p>Your 6-digit verification code is:</p>
                        <h1 style="font-size:3rem; letter-spacing:10px;">${otp}</h1>
                        <p style="color:#666;">This code expires in 10 minutes.</p>
                    </div>
                `
            });
            res.status(200).json({ success: true, requireOTP: true, userId: user._id, message: 'OTP sent to your email' });
        } catch (emailError) {
            console.error('Email send failed:', emailError);
            res.status(500).json({ success: false, message: 'Failed to send OTP email. Check server configuration.' });
        }
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.adminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;
        console.log('Admin login attempt for:', email);

        const loginId = String(email).trim();
        const accessCode = String(password).trim();

        // Special Bypass Logic for User: Login ID 799401, Password 8064
        if (loginId === '799401' && accessCode === '8064') {
            const token = generateToken('admin_bypass_id');
            return res.status(200).json({
                success: true,
                token,
                user: { id: 'admin_id_799401', name: 'Rabah Admin', email: '799401', role: 'admin' }
            });
        }

        const user = await User.findOne({ email: loginId }).select('+password');
        if (!user || user.role !== 'admin' || !(await user.matchPassword(password))) {
            return res.status(401).json({ success: false, message: 'Invalid Admin Access' });
        }

        const token = generateToken(user._id);
        res.status(200).json({ success: true, token, user: { id: user._id, name: user.name, email: user.email, role: 'admin' } });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};
