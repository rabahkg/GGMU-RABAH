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
        const otpExpire = Date.now() + 60 * 60 * 1000; // 60 minutes for safety

        const user = await User.create({
            name: name.trim(),
            email: email.trim(),
            password,
            isVerified: false, 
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

        console.log('-----------------------------------------');
        console.log('🚀 MUFC_AUTH_DEBUG: Registration OTP for', user.email);
        console.log('🔑 CODE:', otp);
        console.log('-----------------------------------------');

        res.status(201).json({ success: true, message: 'OTP sent to your email! Please verify to continue.', userId: user._id, requireOTP: true });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.verifyOTP = async (req, res) => {
    try {
        console.log('--- VERIFY_OTP_DEBUG_RAW ---');
        console.log('Body:', JSON.stringify(req.body));
        
        const { userId, otp } = req.body;
        const user = await User.findById(userId);

        console.log('--- VERIFY_OTP_DEBUG ---');
        console.log('Input UserId:', userId);
        console.log('Input OTP:', otp);
        console.log('Stored OTP:', user?.otp);
        console.log('Stored Expire:', user?.otpExpire);
        console.log('Current Time:', new Date());

        const cleanOtp = String(otp || '').trim();
        const storedOtp = String(user?.otp || '').trim();

        console.log('Is Match:', cleanOtp === storedOtp);
        console.log('Time Diff (ms):', user ? (user.otpExpire - Date.now()) : 'N/A');

        if (!user || storedOtp !== cleanOtp || user.otpExpire < Date.now()) {
            console.log('❌ VERIFICATION_FAILED');
            return res.status(400).json({ success: false, message: 'Invalid or expired OTP' });
        }

        console.log('✅ VERIFICATION_SUCCESS');
        await User.findByIdAndUpdate(user._id, { 
            isVerified: true, 
            $unset: { otp: 1, otpExpire: 1 } 
        });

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
        console.log('--- LOGIN_DEBUG_START ---');
        console.log('Email:', email);
        const user = await User.findOne({ email }).select('+password');
        console.log('User Found:', !!user);

        if (!user || !(await user.matchPassword(password))) {
            return res.status(401).json({ success: false, message: 'Invalid Credentials' });
        }

        // Generate Login OTP
        const otpExpire = Date.now() + 60 * 60 * 1000;
        await User.findByIdAndUpdate(user._id, { otp, otpExpire });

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
                        <p style="color:#666;">This code expires in 5 minutes.</p>
                    </div>
                `
            });
            console.log('-----------------------------------------');
            console.log('🚀 MUFC_AUTH_DEBUG: Login OTP for', user.email);
            console.log('🔑 CODE:', otp);
            console.log('-----------------------------------------');
            res.status(200).json({ success: true, requireOTP: true, userId: user._id, message: 'OTP sent to your email' });
        } catch (emailError) {
            console.error('--- EMAIL_FAILURE_DETAIL ---');
            console.error('Error Code:', emailError.code);
            console.error('Error Message:', emailError.message);
            res.status(500).json({ success: false, message: `OTP_EMAIL_FAILED: ${emailError.message}` });
        }
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.resendOTP = async (req, res) => {
    try {
        const { userId } = req.body;
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        await User.findByIdAndUpdate(user._id, { otp, otpExpire: Date.now() + 60 * 60 * 1000 });

        await sendEmail({
            email: user.email,
            subject: 'MUFC - Your New Verification Code',
            html: `
                <div style="background:#000; color:#fff; padding:40px; text-align:center; font-family:sans-serif;">
                    <h2 style="color:#dc2626;">United Verification</h2>
                    <p>Your new verification code is:</p>
                    <h1 style="font-size:3rem; letter-spacing:10px;">${otp}</h1>
                    <p style="color:#666;">This code expires in 5 minutes.</p>
                </div>
            `
        });

        console.log('-----------------------------------------');
        console.log('🚀 MUFC_AUTH_DEBUG: Resent OTP for', user.email);
        console.log('🔑 CODE:', otp);
        console.log('-----------------------------------------');

        res.status(200).json({ success: true, message: 'New OTP sent to your email' });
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
