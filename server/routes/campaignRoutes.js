const express = require('express');
const router = express.Router();
const multer = require('multer');
const storage = multer.memoryStorage();

const upload = multer({ storage }).fields([
    { name: 'image', maxCount: 1 },
    { name: 'verificationDocument', maxCount: 1 },
]);

const {
    createCampaign,
    getCampaigns,
    getCampaignById,
    getMyCampaigns,
    updateCampaign,
    addCampaignUpdate
} = require('../controllers/campaignController');

const { protect } = require('../middleware/authMiddleware');

// PUBLIC
router.get('/', getCampaigns);
router.get('/:id', getCampaignById);

// PROTECTED
router.use(protect);
router.post('/', upload, createCampaign);
router.get('/my', getMyCampaigns);
router.put('/:id', updateCampaign);
router.post('/:id/updates', addCampaignUpdate);

module.exports = router;