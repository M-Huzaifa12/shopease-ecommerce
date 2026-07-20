const jwt = require('jsonwebtoken');
const User = require('../models/User');

// ─── PROTECT MIDDLEWARE ──────────────────────────────────
// Checks if the user is logged in via JWT cookie
const protect = async (req, res, next) => {
    let token;

    // Read the JWT from the cookie
    token = req.cookies.jwt;

    if (!token) {
        return res.status(401).json({ message: 'Not authorized, no token' });
    }

    try {
        // Verify the token using our secret key
        // If the token was tampered with or expired this will throw an error
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Find the user by the ID stored inside the token
        // .select('-password') means don't include the password field
        req.user = await User.findById(decoded.userId).select('-password');

        // Call next() to pass control to the next middleware or controller
        next();

    } catch (error) {
        res.status(401).json({ message: 'Not authorized, token failed' });
    }
};

// ─── ADMIN MIDDLEWARE ────────────────────────────────────
// Only allows users with role 'admin' to proceed
// Always used AFTER protect middleware
const admin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ message: 'Not authorized as admin' });
    }
};

module.exports = { protect, admin };