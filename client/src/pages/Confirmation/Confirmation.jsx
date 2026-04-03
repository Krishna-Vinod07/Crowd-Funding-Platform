import React, { useEffect } from 'react';
import { useLocation, useNavigate, useParams, Link } from 'react-router-dom';
import Header from '../../components/Header/Header';
import Footer from '../../components/Footer/Footer';
import './Confirmation.css';
import '../../components/Common/global.css';

const Confirmation = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { campaignId } = useParams();

    // Retrieve details passed from the Payment page
    const amount = location.state?.amount || 0;
    const campaignTitle = location.state?.campaignTitle || "the Campaign";
    const donorName = location.state?.donorName || "Valued Donor";

    // Redirect to home if details are missing (e.g., if user navigates here directly)
    useEffect(() => {
        if (!amount || amount === 0) {
            alert("Transaction details unavailable. Redirecting to home.");
            navigate('/');
        }
    }, [amount, navigate]);

    // Format the date and a simple transaction ID
    const transactionDate = new Date().toLocaleDateString();
    const transactionId = `TXN-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;

    // If data is missing during initial load, show a simple message
    if (amount === 0) {
        return null; 
    }

    return (
        <>
            <Header />
            <div className="confirmation-page-container">
                <section className="confirmation-card">
                    <div className="icon-success">
                        <i className="fas fa-check-circle"></i>
                    </div>
                    
                    <h1>Thank You, {donorName}!</h1>
                    <p className="subtitle-success">
                        Your secure donation has been successfully processed.
                    </p>

                    <div className="summary-box">
                        <div className="summary-row primary">
                            <span>Donation Amount</span>
                            <strong>${amount.toFixed(2)}</strong>
                        </div>
                        <div className="summary-row">
                            <span>Campaign Supported</span>
                            <strong>{campaignTitle}</strong>
                        </div>
                        <div className="summary-row">
                            <span>Transaction ID</span>
                            <strong>{transactionId}</strong>
                        </div>
                        <div className="summary-row">
                            <span>Date</span>
                            <strong>{transactionDate}</strong>
                        </div>
                    </div>

                    <p className="closing-message">
                        An official receipt has been sent to your email address. 
                        Your contribution makes a direct, immediate impact on **{campaignTitle}**.
                    </p>

                    <div className="confirmation-actions">
                        <Link to={`/campaign/${campaignId}`} className="btn-secondary">
                            View Campaign Page
                        </Link>
                        <Link to="/" className="btn-primary">
                            Back to Home
                        </Link>
                    </div>
                </section>
            </div>
            <Footer />
        </>
    );
};

export default Confirmation;