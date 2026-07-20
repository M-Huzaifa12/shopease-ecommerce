const jwt = require('jsonwebtoken');

const generateToken = (res, userId) => {
    // Create the token — contains userId, signed with our secret key, expires in 30 days
    const token = jwt.sign(
        { userId },
        process.env.JWT_SECRET,
        { expiresIn: '30d' }
    );

    // Store the token in an HTTP-only cookie
    res.cookie('jwt', token, {
        httpOnly: true,      // JavaScript in the browser cannot access this cookie
        secure: process.env.NODE_ENV !== 'development',  // HTTPS only in production
        sameSite: 'strict',  // prevents cross-site request forgery attacks
        maxAge: 30 * 24 * 60 * 60 * 1000,  // 30 days in milliseconds
    });
};

module.exports = generateToken;