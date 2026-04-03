// server/routes/donationRoutes.js

const express = require('express');
const router = express.Router();
const { processMockDonation } = require('../controllers/donationController');
const { protect } = require('../middleware/authMiddleware'); // 🎯 Import the protect middleware

// 🎯 MODIFIED: Added 'protect' middleware. This ensures that req.user is available 
// in the controller if a user is logged in.
router.post('/process-mock-donation', protect, processMockDonation);

module.exports = router;