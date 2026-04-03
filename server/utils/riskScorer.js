const Donation = require('../models/Donation');

const calculateRiskScore = async (donationData, user, ipAddress) => {
    let risk = 0;

    // 1️⃣ Donation Amount Risk - UPDATED TIERS
    const amount = donationData.donationAmount;
    if (amount > 100000) risk += 65;      // 🔴 Extreme Amount: Automatic Block
    else if (amount > 10000) risk += 35; // 🟡 High Amount: Automatic Review
    else if (amount > 5000) risk += 20;
    else if (amount > 2000) risk += 10;

    // 2️⃣ Donation Frequency Risk (Last hour)
    if (user) {
        const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
        const freq = await Donation.countDocuments({
            user: user._id,
            createdAt: { $gte: oneHourAgo }
        });
        if (freq > 5) risk += 25;
        else if (freq > 3) risk += 15;
    }

    // 3️⃣ Account Age Risk
    if (user && user.createdAt) {
        const ageInDays = (Date.now() - new Date(user.createdAt)) / (1000 * 60 * 60 * 24);
        if (ageInDays < 3) risk += 20;
        else if (ageInDays < 7) risk += 10;
    }

    // 4️⃣ IP Address Reuse Risk (Last 24 hours)
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const ipCount = await Donation.countDocuments({
        ipAddress: ipAddress,
        createdAt: { $gte: oneDayAgo }
    });
    if (ipCount > 10) risk += 20;
    else if (ipCount > 5) risk += 10;

    // 5️⃣ Anonymous/Guest Risk
    if (!user) risk += 5;

    return Math.min(risk, 100);
};

module.exports = { calculateRiskScore };