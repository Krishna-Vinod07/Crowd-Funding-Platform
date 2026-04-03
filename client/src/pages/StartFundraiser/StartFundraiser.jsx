import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/Header/Header';
import Footer from '../../components/Footer/Footer';
import './StartFundraiser.css';
import '../../components/Common/global.css';

// The URL where your Node.js/Express server is running
const API_URL = 'http://localhost:5000/api/campaigns'; 

const StartFundraiser = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    
    const [campaignData, setCampaignData] = useState({
        title: '',
        shortDescription: '',
        category: '', 
        goalAmount: '',
        endDate: '',
        longDescription: '',
        ownerName: '',
        ownerEmail: '',
        documentType: '', // ✅ NEW
    });

    // Existing image
    const [imageFile, setImageFile] = useState(null);

    // ✅ NEW: Verification document
    const [verificationFile, setVerificationFile] = useState(null);

    // ✅ NEW: Bank account details
    const [bankDetails, setBankDetails] = useState({
        accountHolderName: '',
        bankName: '',
        accountNumber: '',
        ifscCode: '',
    });

    // Categories must match backend enum
    const categories = [
        'Medical Emergencies',
        'Education',
        'Business Startups',
        'Social Causes',
        'Emergency',
        'Other'
    ];

    const handleChange = (e) => {
        const { name, value } = e.target;
        setCampaignData(prevData => ({
            ...prevData,
            [name]: value,
        }));
    };

    const handleFileChange = (e) => {
        setImageFile(e.target.files[0]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        
        const token = localStorage.getItem('token');
        if (!token) {
            setError("You must be logged in to create a campaign.");
            setLoading(false);
            return;
        }

        // Existing validations (unchanged)
        if (
            !campaignData.title ||
            !campaignData.goalAmount ||
            !campaignData.longDescription ||
            !campaignData.category ||
            !campaignData.ownerName ||
            !campaignData.ownerEmail
        ) {
            setError("Please fill in all required fields.");
            setLoading(false);
            return;
        }

        if (!imageFile) {
            setError("Please select a campaign image.");
            setLoading(false);
            return;
        }

        // ✅ NEW validations (CRITICAL)
        if (!verificationFile || !campaignData.documentType) {
            setError("Verification document and type are required.");
            setLoading(false);
            return;
        }

        if (
            !bankDetails.accountHolderName ||
            !bankDetails.bankName ||
            !bankDetails.accountNumber ||
            !bankDetails.ifscCode
        ) {
            setError("Please fill in all bank account details.");
            setLoading(false);
            return;
        }

        // --- PREPARE FormData ---
        const formData = new FormData();

        // Existing fields (UNCHANGED)
        formData.append('title', campaignData.title);
        formData.append('fullStory', campaignData.longDescription);
        formData.append('shortDescription', campaignData.shortDescription);
        formData.append('goal', Number(campaignData.goalAmount));
        formData.append('category', campaignData.category);
        formData.append('ownerName', campaignData.ownerName);
        formData.append('ownerEmail', campaignData.ownerEmail);

        if (campaignData.endDate) {
            formData.append('endDate', campaignData.endDate);
        }

        // Main image
        formData.append('image', imageFile);

        // ✅ NEW: verification document + metadata
        formData.append('verificationDocument', verificationFile);
        formData.append('documentType', campaignData.documentType);

        // ✅ NEW: bank details
        formData.append('accountHolderName', bankDetails.accountHolderName);
        formData.append('bankName', bankDetails.bankName);
        formData.append('accountNumber', bankDetails.accountNumber);
        formData.append('ifscCode', bankDetails.ifscCode);

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    // ❗ DO NOT set Content-Type when using FormData
                },
                body: formData,
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Campaign creation failed.');
            }

            alert(`Campaign "${data.title}" submitted for approval!`);
            navigate(`/campaigns/${data._id}`);

        } catch (err) {
            console.error("Campaign submission error:", err);
            setError(err.message || "Unexpected error occurred.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fundraiser-page-container">
            <Header />
            <div className="fundraiser-content-wrapper">
                <form className="fundraiser-form" onSubmit={handleSubmit}>
                    <h2> Start a New Fundraiser</h2>
                    <p className="subtitle">Tell us about your cause and why you need help.</p>

                    {error && <div className="error-alert">{error}</div>}
                    
                    <h3 className="section-title">Campaign Details</h3>

                    {/* EXISTING FORM — UNCHANGED */}
                    <div className="form-group required">
                        <label>Campaign Title</label>
                        <input name="title" value={campaignData.title} onChange={handleChange} required />
                    </div>

                    <div className="form-group-row">
                        <div className="form-group required">
                            <label>Category</label>
                            <select name="category" value={campaignData.category} onChange={handleChange} required>
                                <option value="">Select</option>
                                {categories.map(cat => (
                                    <option key={cat} value={cat}>{cat}</option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group required">
                            <label>Goal Amount</label>
                            <input type="number" name="goalAmount" value={campaignData.goalAmount} onChange={handleChange} required />
                        </div>
                    </div>

                    <div className="form-group required">
                        <label>Short Description</label>
                        <textarea name="shortDescription" value={campaignData.shortDescription} onChange={handleChange} required />
                    </div>

                    <div className="form-group required">
                        <label>Full Story</label>
                        <textarea name="longDescription" value={campaignData.longDescription} onChange={handleChange} required />
                    </div>

                    <div className="form-group required">
                        <label>Campaign Image</label>
                        <input type="file" accept=".jpg,.jpeg,.png" onChange={handleFileChange} required />
                    </div>

                    <hr className="form-divider" />

                    <h3 className="section-title">Campaign Owner</h3>

                    <div className="form-group-row">
                        <input name="ownerName" placeholder="Owner Name" value={campaignData.ownerName} onChange={handleChange} required />
                        <input name="ownerEmail" placeholder="Owner Email" value={campaignData.ownerEmail} onChange={handleChange} required />
                    </div>

                    <hr className="form-divider" />

                    {/* ✅ NEW SECTION — ADDED, NOTHING REMOVED */}
                    <h3 className="section-title">Verification Document</h3>

                    <div className="form-group required">
                        <label>Document Type</label>
                        <select name="documentType" value={campaignData.documentType} onChange={handleChange} required>
                            <option value="">Select Document</option>
                            <option value="Aadhaar">Aadhaar</option>
                            <option value="PAN">PAN</option>
                            <option value="Hospital Letter">Hospital Letter</option>
                            <option value="NGO Certificate">NGO Certificate</option>
                        </select>
                    </div>

                    <div className="form-group required">
                        <label>Upload Verification Document</label>
                        <input
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png"
                            onChange={(e) => setVerificationFile(e.target.files[0])}
                            required
                        />
                    </div>

                    <hr className="form-divider" />

                    <h3 className="section-title">Bank Account Details</h3>

                    <div className="form-group required">
                        <input
                            placeholder="Account Holder Name"
                            value={bankDetails.accountHolderName}
                            onChange={(e) => setBankDetails({ ...bankDetails, accountHolderName: e.target.value })}
                            required
                        />
                    </div>

                    <div className="form-group required">
                        <input
                            placeholder="Bank Name"
                            value={bankDetails.bankName}
                            onChange={(e) => setBankDetails({ ...bankDetails, bankName: e.target.value })}
                            required
                        />
                    </div>

                    <div className="form-group required">
                        <input
                            placeholder="Account Number"
                            value={bankDetails.accountNumber}
                            onChange={(e) => setBankDetails({ ...bankDetails, accountNumber: e.target.value })}
                            required
                        />
                    </div>

                    <div className="form-group required">
                        <input
                            placeholder="IFSC Code"
                            value={bankDetails.ifscCode}
                            onChange={(e) => setBankDetails({ ...bankDetails, ifscCode: e.target.value })}
                            required
                        />
                    </div>

                    <button type="submit" className="btn-primary submit-button" disabled={loading}>
                        {loading ? 'Submitting...' : 'Launch Fundraiser'}
                    </button>

                    <p className="verification-note">
                        All campaigns are verified by our team before launch.
                    </p>
                </form>
            </div>
            <Footer />
        </div>
    );
};

export default StartFundraiser;