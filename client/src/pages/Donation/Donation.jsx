
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '../../components/Header/Header';
import Footer from '../../components/Footer/Footer';
import './Donation.css'; 
import '../../components/Common/global.css';

// API Endpoint for fetching campaign details
const CAMPAIGN_API_URL = 'http://localhost:5000/api/campaigns'; 

const Donation = () => {
    const { campaignId } = useParams();
    const navigate = useNavigate();

    // REAL STATE: Fetch the campaign details here (Title needed for context)
    const [campaign, setCampaign] = useState(null);
    const [loading, setLoading] = useState(true);
    
    // State to handle all form inputs
    const [formData, setFormData] = useState({
        amount: 50, // Default to 50 for testing
        name: '',
        email: '',
        address: '',
        donationType: 'one-time', // Maps to 'frequency' on backend
        note: '', // Maps to 'message' on backend
        isAnonymous: false,
    });
    
    const [showAddress, setShowAddress] = useState(false);

    // --- Fetch Campaign Data for Title ---
    useEffect(() => {
        const fetchCampaignTitle = async () => {
            try {
                const response = await fetch(`${CAMPAIGN_API_URL}/${campaignId}`);
                const data = await response.json();
                if (response.ok) {
                    setCampaign(data);
                } else {
                    console.error("Failed to fetch campaign:", data.message);
                    setCampaign({ title: "Selected Campaign" }); // Fallback
                }
            } catch (error) {
                console.error("Network error fetching campaign:", error);
                setCampaign({ title: "Selected Campaign" }); // Fallback
            } finally {
                setLoading(false);
            }
        };

        if (campaignId) {
            fetchCampaignTitle();
        } else {
            setLoading(false);
        }
    }, [campaignId]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prevData => ({
            ...prevData,
            [name]: type === 'checkbox' ? checked : (name === 'amount' ? Number(value) : value),
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        // Basic form validation
        if (formData.amount < 1 || !formData.name || !formData.email) {
            alert("Please ensure the donation amount is at least $1 and all required fields are filled.");
            return;
        }

        console.log("Donation Data Ready for Payment:", formData);
        
        // Navigate to the payment route, passing all necessary data
        navigate(`/donate/${campaignId}/payment`, { 
            state: { 
                donationDetails: formData,
                campaignTitle: campaign?.title || "Selected Campaign" // Use fetched title or fallback
            } 
        });
    };

    if (loading) return <div className="loading-spinner"><p>Loading campaign details...</p></div>;

    return (
        <div className="donation-page-container">
            <Header />
            <div className="donation-content-wrapper">
                <form className="donation-form" onSubmit={handleSubmit}>
                    <h2>Support {campaign?.title || "Loading..."}</h2>
                    <p className="subtitle">Your generosity can change a life. Thank you!</p>

                    {/* ... rest of the form (remains the same) ... */}
                    
                    {/* 1. Donation Amount */}
                    <div className="form-group required">
                        <label htmlFor="amount">Donation Amount ($)</label>
                        <input
                            type="number"
                            id="amount"
                            name="amount"
                            value={formData.amount}
                            onChange={handleChange}
                            placeholder="Minimum $1"
                            required
                            min="1"
                        />
                    </div>

                    {/* 2. Donation Type (One-time or Monthly) */}
                    <div className="form-group">
                        <label>Donation Frequency</label>
                        <div className="radio-group">
                            <label>
                                <input
                                    type="radio"
                                    name="donationType"
                                    value="one-time"
                                    checked={formData.donationType === 'one-time'}
                                    onChange={handleChange}
                                />
                                One-Time Donation
                            </label>
                            <label>
                                <input
                                    type="radio"
                                    name="donationType"
                                    value="monthly"
                                    checked={formData.donationType === 'monthly'}
                                    onChange={handleChange}
                                />
                                Monthly Donation
                            </label>
                        </div>
                    </div>

                    <hr className="form-divider" />
                    <h3>Donor Information</h3>

                    {/* 3. Name and Email */}
                    <div className="form-group-row">
                        <div className="form-group required">
                            <label htmlFor="name">Full Name</label>
                            <input
                                type="text"
                                id="name"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="form-group required">
                            <label htmlFor="email">Email Address</label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    {/* 4. Address Checkbox (Optional) */}
                    <div className="form-group">
                            <label className="checkbox-label">
                                <input
                                    type="checkbox"
                                    checked={showAddress}
                                    onChange={() => setShowAddress(!showAddress)}
                                />
                                I would like to provide my mailing address for tax receipt / thank you card.
                            </label>
                    </div>

                    {/* 5. Address (Conditional) */}
                    {showAddress && (
                        <div className="form-group transition-in">
                            <label htmlFor="address">Mailing Address (Street, City, Postal/Zip)</label>
                            <textarea
                                id="address"
                                name="address"
                                value={formData.address}
                                onChange={handleChange}
                                rows="3"
                            ></textarea>
                        </div>
                    )}


                    {/* 6. Note on Donation (Optional) */}
                    <div className="form-group">
                        <label htmlFor="note">Message / Note on Donation (Optional)</label>
                        <textarea
                            id="note"
                            name="note"
                            value={formData.note}
                            onChange={handleChange}
                            rows="2"
                        ></textarea>
                    </div>

                    {/* 7. Anonymity Option */}
                    <div className="form-group">
                        <label className="checkbox-label">
                            <input
                                type="checkbox"
                                name="isAnonymous"
                                checked={formData.isAnonymous}
                                onChange={handleChange}
                            />
                            Donate Anonymously (Your name will not be displayed publicly.)
                        </label>
                    </div>

                    <hr className="form-divider" />
                    
                    {/* 8. Submit Button */}
                    <button type="submit" className="btn-primary donate-button">
                        <i className="fas fa-lock"></i>
                        Confirm Donation and Proceed to Payment
                    </button>
                    <p className="security-note">All transactions are processed securely.</p>
                </form>
            </div>
            <Footer />
        </div>
    );
};

export default Donation;