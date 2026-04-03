// server/middleware/adminMiddleware.js

const admin = (req, res, next) => {
    // Check if req.user exists (protection middleware must run first)
    if (!req.user) {
        return res.status(401).json({ message: 'Not authorized, no token provided.' });
    }

    // 🎯 CRITICAL: Check the user's role field (Assuming your User model has a 'role' field)
    if (req.user.role === 'admin') {
        next(); // User is an admin, proceed
    } else {
        // User is authenticated but is not an admin
        res.status(403).json({ message: 'Not authorized as admin.' });
    }
};

module.exports = { admin };