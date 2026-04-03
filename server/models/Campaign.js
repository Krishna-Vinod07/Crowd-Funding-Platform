const mongoose = require('mongoose');

const campaignSchema = new mongoose.Schema({
    user: { 
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },

    title: {
        type: String,
        required: true,
        trim: true,
    },

    // OWNER DETAILS (IMPORTANT)
    ownerName: {
        type: String,
        required: [true, 'Please provide the Owner Full Name or Organization Name.'],
        trim: true,
        maxlength: [150, 'Owner Name cannot be more than 150 characters.'],
    },

    ownerEmail: {
        type: String,
        required: [true, 'Please provide a valid contact email for the owner.'],
        match: [
            /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
            'Please add a valid email address.'
        ],
        trim: true,
        lowercase: true,
    },

    category: {
        type: String,
        enum: [
            'Medical Emergencies', 
            'Education', 
            'Business Startups', 
            'Social Causes', 
            'Emergency', 
            'Other'
        ],
        required: true,
    },

    goal: {
        type: Number,
        required: true,
        min: 1,
    },

    currentAmount: {
        type: Number,
        default: 0,
    },

    shortDescription: {
        type: String,
        maxlength: 150,
        required: true,
    },

    fullStory: {
        type: String,
        required: true,
    },

    image: {
        type: String,
        default: 'https://via.placeholder.com/400x250',
    },

    // ✅ NEW: VERIFICATION DOCUMENT
    verificationDocument: {
        documentType: {
            type: String,
            enum: ['Aadhaar', 'PAN', 'Hospital Letter', 'NGO Certificate', 'Other'],
            required: true,
        },
        documentFile: {
            type: String, // base64 / cloud URL
            required: true,
        },
        verified: {
            type: Boolean,
            default: false,
        },
    },

    // ✅ NEW: BANK ACCOUNT DETAILS (ADMIN ONLY)
    bankDetails: {
        accountHolderName: {
            type: String,
            required: true,
        },
        bankName: {
            type: String,
            required: true,
        },
        accountNumber: {
            type: String,
            required: true,
        },
        ifscCode: {
            type: String,
            required: true,
        },
    },

    status: {
        type: String,
        enum: ['pending', 'active', 'completed', 'cancelled', 'rejected'],
        default: 'pending',
    },

    startDate: {
        type: Date,
        default: Date.now,
    },

    endDate: {
        type: Date,
    },

    donations: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Donation',
    }],

    updates: [
        {
            date: { type: Date, default: Date.now },
            text: { type: String },
        }
    ],

    isApproved: {
        type: Boolean,
        default: false,
    },

    approvedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    },

    approvedAt: {
        type: Date,
    },

    createdAt: {
        type: Date,
        default: Date.now,
    },
});

campaignSchema.set('toJSON', { virtuals: true });
campaignSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Campaign', campaignSchema);