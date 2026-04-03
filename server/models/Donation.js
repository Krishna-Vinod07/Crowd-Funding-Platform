const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema({
    user: { 
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null, 
    },
    campaign: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Campaign',
        required: true,
    },
    donorName: { 
        type: String,
        required: true,
    },
    donorEmail: { 
        type: String,
        required: false, 
    },
    donationAmount: {
        type: Number,
        required: true,
        min: 1,
    },
    // 🛡️ NEW SECURITY FIELDS
    riskScore: { 
        type: Number, 
        default: 0 
    },
    ipAddress: { 
        type: String 
    },
    status: {
        type: String,
        // Expanded to handle AI decisions
        enum: ['succeeded', 'failed', 'blocked', 'pending_review'],
        default: 'succeeded',
    },
    paymentIntentId: { 
        type: String,
        required: true,
        unique: true,
    },
    message: { 
        type: String,
        maxlength: 500,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model('Donation', donationSchema);