const Campaign = require('../models/Campaign');
const User = require('../models/User');
const Donation = require('../models/Donation');

// =====================================================================
// @desc    Get all campaigns (for admin review)
// @route   GET /api/admin/campaigns
// =====================================================================
const getAllCampaignsAdmin = async (req, res) => {
    try {
        const campaigns = await Campaign.find({})
            .populate('user', 'name email')
            .sort({ createdAt: -1 });

        const formattedCampaigns = campaigns.map(camp => ({
            _id: camp._id,
            title: camp.title,
            goal: camp.goal,
            currentAmount: camp.currentAmount,
            status: camp.status,
            createdAt: camp.createdAt,

            ownerName: camp.ownerName || camp.user?.name || "Unknown",
            ownerEmail: camp.ownerEmail || camp.user?.email || "N/A",

            // ✅ VERIFICATION DOCUMENT (CRITICAL FIX)
            documentType: camp.verificationDocument?.documentType || null,
            documentFile: camp.verificationDocument?.documentFile || null,
            verificationStatus: camp.verificationDocument?.verified || false,

            // ✅ BANK DETAILS (CRITICAL FIX)
            accountHolderName: camp.bankDetails?.accountHolderName || '',
            bankName: camp.bankDetails?.bankName || '',
            accountNumber: camp.bankDetails?.accountNumber || '',
            ifscCode: camp.bankDetails?.ifscCode || '',

            // existing
            isApproved: camp.isApproved,
        }));

        res.status(200).json(formattedCampaigns);

    } catch (error) {
        console.error("Admin Campaign Fetch Error:", error);
        res.status(500).json({ message: 'Server error fetching campaigns.' });
    }
};

// =====================================================================
// 🛡️ Get all donations flagged for manual review
// =====================================================================
const getFlaggedDonations = async (req, res) => {
    try {
        const flagged = await Donation.find({ status: 'pending_review' })
            .populate('user', 'name email')
            .populate('campaign', 'title')
            .sort({ createdAt: -1 });

        res.status(200).json(flagged);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching flagged donations.' });
    }
};

// =====================================================================
// 🛡️ Approve / Reject donation
// =====================================================================
const reviewDonation = async (req, res) => {
    const { action } = req.body;

    try {
        const donation = await Donation.findById(req.params.id);
        if (!donation) return res.status(404).json({ message: 'Donation not found.' });

        if (action === 'approve') {
            donation.status = 'succeeded';
            await Campaign.findByIdAndUpdate(donation.campaign, {
                $inc: { currentAmount: donation.donationAmount },
                $push: { donations: donation._id }
            });
        } else {
            donation.status = 'blocked';
        }

        await donation.save();
        res.json({ message: `Donation ${action}d successfully.` });

    } catch (error) {
        res.status(500).json({ message: 'Error processing donation review.' });
    }
};

// =====================================================================
// @desc    Admin update campaign status
// =====================================================================
const adminUpdateCampaign = async (req, res) => {
    const { status } = req.body;

    try {
        const campaign = await Campaign.findById(req.params.id);
        if (!campaign) return res.status(404).json({ message: 'Campaign not found' });

        campaign.status = status;

        if (status === 'active') {
            campaign.isApproved = true;
            campaign.approvedBy = req.user._id;
            campaign.approvedAt = Date.now();

            if (campaign.verificationDocument) {
                campaign.verificationDocument.verified = true;
            }
        }

        await campaign.save();
        res.json({ message: 'Campaign updated', campaign });

    } catch (error) {
        res.status(500).json({ message: 'Error updating campaign.' });
    }
};

// =====================================================================
// @desc    Admin delete campaign
// =====================================================================
const adminDeleteCampaign = async (req, res) => {
    try {
        const campaign = await Campaign.findById(req.params.id);
        if (!campaign) return res.status(404).json({ message: 'Campaign not found' });

        await User.findByIdAndUpdate(campaign.user, {
            $pull: { createdCampaigns: req.params.id }
        });

        await Donation.deleteMany({ campaign: req.params.id });
        await campaign.deleteOne();

        res.json({ message: 'Campaign deleted.' });

    } catch (error) {
        res.status(500).json({ message: 'Error deleting campaign.' });
    }
};

module.exports = {
    getAllCampaignsAdmin,
    getFlaggedDonations,
    reviewDonation,
    adminUpdateCampaign,
    adminDeleteCampaign
};