import React, { useState, useEffect } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
// 🎯 IMPORT useAuth to get the current user's token
import { useAuth } from "../../context/AuthContext";
import Header from "../../components/Header/Header";
import Footer from "../../components/Footer/Footer";
import "./Payment.css";
import "../../components/Common/global.css";

const DONATION_API_URL = "http://localhost:5000/api/donations/process-mock-donation";

const Payment = () => {
    const { campaignId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    
    // 🎯 Use useAuth to get the token and authentication status
    const { token, isAuthenticated } = useAuth(); 

    const donationDetails = location.state?.donationDetails;
    const campaignTitle = location.state?.campaignTitle || "Selected Campaign";

    const amount = donationDetails?.amount || 0;
    const donorName = donationDetails?.name || "Anonymous";

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Redirect if missing donation details
    useEffect(() => {
        if (!donationDetails || !campaignId || amount <= 0) {
            console.error("Missing donation details. Redirecting.");
            navigate(`/campaigns/${campaignId || ""}`, { // Corrected path to /campaigns/
                state: { error: "Missing donation details. Please start again." }
            });
        }
    }, [donationDetails, campaignId, navigate, amount]);

    const [paymentDetails, setPaymentDetails] = useState({
        cardName: donationDetails?.isAnonymous ? "Anonymous Donor" : donorName,
        cardNumber: "",
        expiryDate: "",
        CVV: "",
    });

    const formatCardNumber = (value) => {
        const cleanValue = value.replace(/\D/g, "");
        return cleanValue.match(/.{1,4}/g)?.join(" ") || "";
    };

    const formatExpiryDate = (value) => {
        const cleanValue = value.replace(/\D/g, "");
        return cleanValue.length > 2
            ? `${cleanValue.slice(0, 2)}/${cleanValue.slice(2, 4)}`
            : cleanValue;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        let formattedValue = value;

        if (name === "cardNumber") {
            formattedValue = formatCardNumber(value);
        } else if (name === "expiryDate") {
            formattedValue = formatExpiryDate(value);
        }

        setPaymentDetails((prev) => ({ ...prev, [name]: formattedValue }));
    };

    // -------------------------------
    // 🔥 MODIFIED MOCK PAYMENT HANDLER
    // -------------------------------
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        // 🎯 SECURITY CHECK: Ensure user is logged in
        if (!isAuthenticated || !token) {
            setError("You must be logged in to complete a donation.");
            setLoading(false);
            // Optionally redirect to login page
            // navigate('/login', { state: { from: location.pathname } }); 
            return;
        }


        const cleanCardNumber = paymentDetails.cardNumber.replace(/\s/g, "");

        if (cleanCardNumber.length < 16 || paymentDetails.CVV.length < 3) {
            setError("Please enter valid card details.");
            setLoading(false);
            return;
        }

        try {
            const response = await fetch(DONATION_API_URL, {
                method: "POST",
                headers: { 
                    "Content-Type": "application/json",
                    // 🎯 CRITICAL FIX: Include the Authorization header with the token
                    "Authorization": `Bearer ${token}`, 
                },
                body: JSON.stringify({
                    donationAmount: amount,
                    campaignId: campaignId,
                    donorName: donationDetails.isAnonymous ? "Anonymous" : donorName,
                    donorEmail: donationDetails.email,
                    message: donationDetails.note,
                }),
            });

            const data = await response.json();

            console.log("Donation Response:", data);

            if (!response.ok || !data.success) {
                // The error message from the backend (e.g., "Not authorized, no token" or a validation error)
                throw new Error(data.message || "Payment failed.");
            }

            // SUCCESS → Redirect to confirmation
            navigate(`/donate/${campaignId}/confirmation`, {
                state: {
                    amount: amount,
                    campaignTitle: campaignTitle,
                    donorName: donationDetails.isAnonymous ? "Anonymous Donor" : donorName
                },
            });

        } catch (err) {
            console.error("Payment Error:", err);
            setError(err.message || "Unexpected error during payment.");
        } finally {
            setLoading(false);
        }
    };

    if (!donationDetails) {
        return (
            <div className="payment-page-container">
                <Header />
                <div className="loading-message">Loading donation details...</div>
                <Footer />
            </div>
        );
    }

    return (
        <>
            <Header />
            <div className="payment-page-container">
                <section className="payment-gateway">
                    <h2>Finalize Your Donation</h2>
                    <p className="subtitle">
                        Complete your payment to support <strong>{campaignTitle}</strong>.
                    </p>

                    {error && (
                        <div className="error-message-box">
                            <i className="fas fa-exclamation-triangle"></i>
                            <p>{error}</p>
                        </div>
                    )}

                    <div className="payment-content-wrapper">
                        <div className="order-summary-card">
                            <h3>Donation Summary</h3>

                            <div className="summary-item">
                                <span>Campaign:</span>
                                <strong>{campaignTitle}</strong>
                            </div>

                            <div className="summary-item">
                                <span>Donor:</span>
                                <strong>{donationDetails.isAnonymous ? "Anonymous" : donorName}</strong>
                            </div>

                            <div className="summary-total">
                                <span>Total Amount:</span>
                                <strong>${amount.toFixed(2)}</strong>
                            </div>

                            <div className="security-note">
                                <i className="fas fa-lock"></i>
                                <p>Your payment is securely simulated for testing.</p>
                            </div>
                        </div>

                        <form className="payment-form" onSubmit={handleSubmit}>
                            <h3>Payment Details (Simulated)</h3>

                            <div className="payment-methods">
                                <i className="fab fa-cc-visa"></i>
                                <i className="fab fa-cc-mastercard"></i>
                                <i className="fab fa-cc-amex"></i>
                            </div>

                            <div className="form-group">
                                <label>Name on Card</label>
                                <input
                                    type="text"
                                    name="cardName"
                                    value={paymentDetails.cardName}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Card Number</label>
                                <input
                                    type="text"
                                    name="cardNumber"
                                    inputMode="numeric"
                                    value={paymentDetails.cardNumber}
                                    onChange={handleChange}
                                    required
                                    maxLength="19"
                                    placeholder="XXXX XXXX XXXX XXXX"
                                />
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Expiry Date</label>
                                    <input
                                        type="text"
                                        name="expiryDate"
                                        inputMode="numeric"
                                        value={paymentDetails.expiryDate}
                                        onChange={handleChange}
                                        required
                                        maxLength="5"
                                        placeholder="MM/YY"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>CVV</label>
                                    <input
                                        type="password"
                                        name="CVV"
                                        inputMode="numeric"
                                        value={paymentDetails.CVV}
                                        onChange={handleChange}
                                        required
                                        maxLength="4"
                                        placeholder="***"
                                    />
                                </div>
                            </div>

                            <button type="submit" className="btn-primary payment-button" disabled={loading}>
                                {loading ? (
                                    <>
                                        <i className="fas fa-spinner fa-spin"></i> Processing...
                                    </>
                                ) : (
                                    `Pay $${amount.toFixed(2)}`
                                )}
                            </button>
                        </form>
                    </div>
                </section>
            </div>
            <Footer />
        </>
    );
};

export default Payment;