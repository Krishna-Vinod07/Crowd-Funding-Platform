// server/routes/dashboardRoutes.js

const express = require('express');
const router = express.Router();
// Import the new controller function
const { getMyCampaigns, getDonatedCampaigns } = require('../controllers/campaignController'); 
const { protect } = require('../middleware/authMiddleware'); 

// Apply protection to all dashboard routes
router.use(protect);

// GET /api/dashboard/created - Get campaigns created by the logged-in user
// Reuses the existing getMyCampaigns controller
router.route('/created').get(getMyCampaigns); 

// GET /api/dashboard/donated - Get campaigns the user has donated to
// Uses the new getDonatedCampaigns controller
router.route('/donated').get(getDonatedCampaigns); 

module.exports = router;