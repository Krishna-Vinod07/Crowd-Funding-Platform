const Donation = require('../models/Donation');
const Campaign = require('../models/Campaign');
const { calculateRiskScore } = require('../utils/riskScorer');

const processMockDonation = async (req, res) => {
    const userId = req.user ? req.user._id : null; 
    const { donationAmount, campaignId, donorName, donorEmail, message } = req.body;
    const ipAddress = req.ip || req.headers['x-forwarded-for'];

    if (!donationAmount || donationAmount < 1 || !campaignId || !donorName) {
        return res.status(400).json({ message: 'Missing required donation details.' });
    }

    try {
        const campaign = await Campaign.findById(campaignId);
        if (!campaign) {
            return res.status(404).json({ message: 'Campaign not found.' });
        }

        // 🛡️ EXECUTE AI RISK SCORING
        const riskScore = await calculateRiskScore(req.body, req.user, ipAddress);

        // 📌 AI DECISION BRANCHING - UPDATED WITH >= 
        let finalStatus = "succeeded";
        
        if (riskScore >= 60) {  // 🔴 BLOCK
            return res.status(403).json({ 
                success: false, 
                message: "Security Alert: This transaction has been blocked for safety.",
                riskScore 
            });
        } 
        
        if (riskScore >= 30) { // 🟡 REVIEW
            finalStatus = "pending_review";
        }

        const mockIntentId = `mock_${Date.now()}_${Math.random().toString(36).substring(2, 10)}`;

        const newDonation = new Donation({
            user: userId, 
            campaign: campaignId,
            donorName,
            donorEmail: donorEmail || (userId ? req.user.email : "anonymous@example.com"), 
            donationAmount,
            paymentIntentId: mockIntentId,
            status: finalStatus, 
            riskScore,          
            ipAddress,          
            message
        });

        const savedDonation = await newDonation.save();

        // 🛡️ ONLY UPDATE CAMPAIGN IF STATUS IS SUCCEEDED
        if (finalStatus === "succeeded") {
            campaign.currentAmount = (campaign.currentAmount || 0) + Number(donationAmount);
            campaign.donations.push(savedDonation._id);
            await campaign.save({ validateBeforeSave: false });
        }

        return res.status(200).json({
            success: true,
            message: finalStatus === "succeeded" 
                ? "Donation successfully processed (Mock)" 
                : "Donation received and flagged for manual security review.",
            donation: savedDonation,
            riskScore
        });

    } catch (error) {
        console.error('Mock Donation Error:', error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error during donation processing.",
        });
    }
};

module.exports = { processMockDonation };