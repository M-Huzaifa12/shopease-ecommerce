const User = require('../models/User');
const generateToken = require('../utils/generateToken');

// ─── REGISTER ───────────────────────────────────────────
// POST /api/auth/register
const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Check if all fields are provided
        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Please fill in all fields' });
        }

        // Check if user already exists with this email
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists with this email' });
        }

        // Create the user — password gets hashed automatically by our pre('save') hook
        const user = await User.create({ name, email, password });

        // Generate JWT token and set cookie
        generateToken(res, user._id);

        // Send back user data (never send the password)
        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── LOGIN ───────────────────────────────────────────────
// POST /api/auth/login
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check if fields are provided
        if (!email || !password) {
            return res.status(400).json({ message: 'Please provide email and password' });
        }

        // Find user by email
        const user = await User.findOne({ email });

        // Check if user exists AND password matches
        if (user && (await user.matchPassword(password))) {
            generateToken(res, user._id);

            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── LOGOUT ──────────────────────────────────────────────
// POST /api/auth/logout
const logoutUser = (req, res) => {
    // Clear the cookie by setting it to empty with immediate expiry
    res.cookie('jwt', '', {
        httpOnly: true,
        expires: new Date(0),
    });
    res.json({ message: 'Logged out successfully' });
};

// ─── GET PROFILE ─────────────────────────────────────────
// GET /api/auth/profile  (protected route)
const getUserProfile = async (req, res) => {
    try {
        // req.user is set by our auth middleware (we'll build that next)
        const user = await User.findById(req.user._id).select('-password');
        if (user) {
            res.json(user);
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { registerUser, loginUser, logoutUser, getUserProfile };