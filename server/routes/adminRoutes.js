const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/adminMiddleware');

const {
    getAllCampaignsAdmin,
    getFlaggedDonations,
    reviewDonation,
    adminUpdateCampaign,
    adminDeleteCampaign
} = require('../controllers/adminController');

// =====================================================================
// SECURITY MIDDLEWARE
// =====================================================================
router.use(protect);
router.use(admin);

// =====================================================================
// CAMPAIGN MANAGEMENT
// =====================================================================
router.route('/campaigns')
    .get(getAllCampaignsAdmin);

router.route('/campaigns/:id')
    .put(adminUpdateCampaign)
    .delete(adminDeleteCampaign);

// =====================================================================
// SECURITY & RISK MANAGEMENT
// =====================================================================
router.route('/flagged-donations')
    .get(getFlaggedDonations);

router.route('/review-donation/:id')
    .put(reviewDonation);

// =====================================================================
// EXPORT ROUTER
// =====================================================================
module.exports = router;