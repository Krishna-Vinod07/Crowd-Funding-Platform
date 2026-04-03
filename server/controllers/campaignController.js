const Campaign = require('../models/Campaign');
const User = require('../models/User'); 
const Donation = require('../models/Donation');
const mongoose = require('mongoose');

// Helper
const validateObjectId = (id, res) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        res.status(404).json({ message: 'Invalid Campaign ID' });
        return false;
    }
    return true;
};

// ✅ GET ALL CAMPAIGNS (PUBLIC ONLY ACTIVE)
const getCampaigns = async (req, res) => {
    try {
        const campaigns = await Campaign.find({ status: 'active' })
            .populate('user', 'name profileImage');

        res.json(campaigns);
    } catch (error) {
        res.status(500).json({ message: 'Server error fetching campaigns' });
    }
};

// ✅ GET CAMPAIGN BY ID (BLOCK UNAPPROVED FOR NON-ADMIN)
const getCampaignById = async (req, res) => {
    if (!validateObjectId(req.params.id, res)) return;

    const campaign = await Campaign.findById(req.params.id)
        .populate('user', 'name email profileImage')
        .populate({
            path: 'donations',
            populate: { path: 'user', select: 'name profileImage' }
        });

    if (!campaign) {
        return res.status(404).json({ message: 'Campaign not found' });
    }

    // 🔒 CRITICAL SECURITY CHECK
    if (campaign.status !== 'active' && req.user?.role !== 'admin') {
        return res.status(403).json({
            message: 'Campaign is under admin review.',
        });
    }

    res.json(campaign);
};

// ✅ CREATE CAMPAIGN (FORCE PENDING)
const createCampaign = async (req, res) => {
    try {
        const imageFile = req.files?.image?.[0];
        const docFile = req.files?.verificationDocument?.[0];

        if (!imageFile || !docFile) {
            return res.status(400).json({
                message: 'Campaign image and verification document are required.',
            });
        }

        const {
            title,
            category,
            goal,
            shortDescription,
            fullStory,
            endDate,
            ownerName,
            ownerEmail,
            documentType,
            accountHolderName,
            bankName,
            accountNumber,
            ifscCode
        } = req.body;

        const newCampaign = new Campaign({
            user: req.user._id,
            title,
            category,
            goal: Number(goal),
            shortDescription,
            fullStory,
            ownerName,
            ownerEmail,
            endDate: endDate || null,

            image: `data:${imageFile.mimetype};base64,${imageFile.buffer.toString('base64')}`,

            verificationDocument: {
                documentType,
                documentFile: `data:${docFile.mimetype};base64,${docFile.buffer.toString('base64')}`,
                verified: false,
            },

            bankDetails: {
                accountHolderName,
                bankName,
                accountNumber,
                ifscCode,
            },

            // 🔒 FORCE ADMIN APPROVAL
            status: 'pending',
            isApproved: false,
        });

        const createdCampaign = await newCampaign.save();

        await User.findByIdAndUpdate(req.user._id, {
            $push: { createdCampaigns: createdCampaign._id }
        });

        res.status(201).json({
            message: 'Campaign submitted for admin review.',
            campaign: createdCampaign,
        });

    } catch (error) {
        console.error('Create Campaign Error:', error);
        res.status(500).json({ message: 'Server error while creating campaign.' });
    }
};

// EXISTING FUNCTIONS (UNCHANGED)
const getMyCampaigns = async (req, res) => {
    const campaigns = await Campaign.find({ user: req.user._id });
    res.json(campaigns);
};

const updateCampaign = async (req, res) => {
    if (!validateObjectId(req.params.id, res)) return;
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) return res.status(404).json({ message: 'Not found' });

    if (campaign.user.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Unauthorized' });
    }

    // 🔒 BLOCK UPDATES AFTER APPROVAL
    if (campaign.status === 'active') {
        return res.status(403).json({
            message: 'Approved campaigns cannot be modified.',
        });
    }

    const updated = await Campaign.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
};

const addCampaignUpdate = async (req, res) => {
    if (!validateObjectId(req.params.id, res)) return;
    const campaign = await Campaign.findById(req.params.id);

    if (campaign.status !== 'active') {
        return res.status(403).json({
            message: 'Updates allowed only for approved campaigns.',
        });
    }

    campaign.updates.push({ text: req.body.text });
    await campaign.save();
    res.json(campaign);
};

const getDonatedCampaigns = async (req, res) => {
    try {
        const campaigns = await Donation.aggregate([
            { $match: { user: req.user._id, status: 'succeeded' } },
            {
                $group: {
                    _id: '$campaign',
                    totalDonated: { $sum: '$donationAmount' },
                    donationCount: { $sum: 1 }
                }
            }
        ]);
        res.json(campaigns);
    } catch {
        res.status(500).json({ message: 'Error fetching donations' });
    }
};

module.exports = {
    getCampaigns,
    getCampaignById,
    createCampaign,
    getMyCampaigns,
    updateCampaign,
    addCampaignUpdate,
    getDonatedCampaigns,
};