const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const { randomInt } = require('crypto');

// Generate cryptographically secure 6-digit OTP
const generateOTP = () => randomInt(100000, 999999).toString();

// Send OTP Email
const sendEmail = async (email, otp) => {
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL,
            pass: process.env.APP_PASSWORD
        }
    });

    const mailOptions = {
        from: `"BookShelf App" <${process.env.EMAIL}>`,
        to: email,
        subject: 'Your Password Reset OTP – BookShelf',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 480px; margin: auto; padding: 32px; border: 1px solid #e5e7eb; border-radius: 12px;">
            <h2 style="color: #3b1fa8; margin-bottom: 8px;">Password Reset Request</h2>
            <p style="color: #4b5563;">Use the OTP below to reset your BookShelf password. It expires in <strong>10 minutes</strong>.</p>
            <div style="background: #f3f0ff; border-radius: 8px; padding: 24px; text-align: center; margin: 24px 0;">
              <span style="font-size: 36px; font-weight: 700; letter-spacing: 10px; color: #5a2fd4;">${otp}</span>
            </div>
            <p style="color: #6b7280; font-size: 13px;">If you did not request a password reset, please ignore this email.</p>
          </div>
        `
    };

    await transporter.sendMail(mailOptions);
};

// Register User
const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        // Security: ignore any role sent from client — always register as 'user'
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role: 'user'
        });

        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
            expiresIn: '7d'
        });

        res.status(201).json({
            message: 'User registered successfully',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Login User
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const isPasswordMatch = await bcrypt.compare(password, user.password);
        if (!isPasswordMatch) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
            expiresIn: '7d'
        });

        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Forgot Password — Send OTP
const forgotPassword = async (req, res) => {
    try {
        const email = req.body.email?.trim().toLowerCase();

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: 'Email is not registered.' });
        }

        const otp = generateOTP();
        user.otp = otp;
        user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
        user.otpVerified = false;
        await user.save();

        await sendEmail(email, otp);

        res.json({ message: 'OTP sent successfully. Check your email.' });
    } catch (error) {
        // Surface Gmail auth errors clearly for easier debugging
        if (error.code === 'EAUTH' || error.responseCode === 535) {
            return res.status(500).json({
                message: 'Email service authentication failed. Check EMAIL and APP_PASSWORD in your .env file.'
            });
        }
        res.status(500).json({ message: 'Failed to send OTP. Please try again.' });
    }
};

// Verify OTP
const verifyOTP = async (req, res) => {
    try {
        const email = req.body.email?.trim().toLowerCase();
        const { otp } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: 'Email is not registered.' });
        }

        if (!user.otp) {
            return res.status(400).json({ message: 'No OTP was requested. Please request a new one.' });
        }

        // Check expiry before value to give the right error message
        if (user.otpExpiry < Date.now()) {
            user.otp = null;
            user.otpExpiry = null;
            await user.save();
            return res.status(400).json({ message: 'OTP has expired. Please request a new one.' });
        }

        if (user.otp !== otp) {
            return res.status(400).json({ message: 'Invalid OTP. Please try again.' });
        }

        // Clear OTP and mark as verified — prevents reuse
        user.otp = null;
        user.otpExpiry = null;
        user.otpVerified = true;
        await user.save();

        res.json({ message: 'OTP verified successfully.' });
    } catch (error) {
        res.status(500).json({ message: 'OTP verification failed. Please try again.' });
    }
};

// Reset Password
const resetPassword = async (req, res) => {
    try {
        const email = req.body.email?.trim().toLowerCase();
        const { newPassword } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: 'Email is not registered.' });
        }

        // Guard: OTP must have been verified first (prevents skipping step 2)
        if (!user.otpVerified) {
            return res.status(400).json({
                message: 'OTP not verified. Please complete OTP verification first.'
            });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;
        user.otpVerified = false; // clear — one-time use
        await user.save();

        res.json({ message: 'Password reset successfully. You can now log in.' });
    } catch (error) {
        res.status(500).json({ message: 'Password reset failed. Please try again.' });
    }
};

module.exports = { register, login, forgotPassword, verifyOTP, resetPassword };
