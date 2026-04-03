// server/models/User.js
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: true,
    },
    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user',
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    // You can add more profile fields here
    profileImage: {
        type: String, // URL to image
        default: 'https://i.imgur.com/rSjX4Jq.png', // Placeholder or default avatar
    },
    bio: {
        type: String,
        maxlength: 200,
    },
    // campaigns created by this user
    createdCampaigns: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Campaign',
    }],
    // donations made by this user
    donationsMade: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Donation',
    }],
});

module.exports = mongoose.model('User', userSchema);