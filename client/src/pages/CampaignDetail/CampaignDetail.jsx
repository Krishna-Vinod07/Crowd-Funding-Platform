import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '../../components/Header/Header';
import Footer from '../../components/Footer/Footer';
import './CampaignDetail.css';
import '../../components/Common/global.css';

const API_URL = 'http://localhost:5000/api/campaigns';

const CampaignDetail = () => {
    const { campaignId } = useParams();
    const navigate = useNavigate();

    const [campaign, setCampaign] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!campaignId) {
            setError("Error: Campaign ID is missing from the URL.");
            setLoading(false);
            return;
        }

        const fetchCampaign = async () => {
            setLoading(true);
            setError(null);

            try {
                const response = await fetch(`${API_URL}/${campaignId}`);

                const contentType = response.headers.get("content-type");
                if (contentType && contentType.indexOf("text/html") !== -1) {
                    throw new Error("Server returned an HTML error page instead of data.");
                }

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || `Failed to load campaign: ${campaignId}`);
                }

                setCampaign(data);
            } catch (err) {
                console.error("API Fetch Error:", err);
                setError(err.message || "Could not connect to API.");
                setCampaign(null);
            } finally {
                setLoading(false);
            }
        };

        fetchCampaign();
    }, [campaignId]);

    if (loading) return <div className="loading-spinner"><p>Loading campaign...</p></div>;
    if (error) return (
        <div className="error-page">
            <Header />
            <div className="error-message-box">
                <h2>Campaign Fetch Error</h2>
                <p>{error}</p>
                <button onClick={() => navigate('/')}>Back to Campaigns</button>
            </div>
            <Footer />
        </div>
    );

    if (!campaign) return <div className="error-message"><p>Campaign not found or data empty.</p></div>;

    const currentAmount = Number(campaign.currentAmount) || 0;
    const goal = Number(campaign.goal) || 1;

    const percentage = Math.min(100, (currentAmount / goal) * 100).toFixed(2);

    let remainingDays = 0;
    if (campaign.endDate) {
        const now = new Date();
        const endDate = new Date(campaign.endDate);
        const diffTime = endDate.getTime() - now.getTime();
        if (diffTime > 0) {
            remainingDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        }
    }

    const imageSource = campaign.image || 'https://via.placeholder.com/400x250';
    const storyHtml = campaign.fullStory
        ? `<p>${campaign.fullStory.split('\n').join('</p><p>')}</p>`
        : '<p>No story provided.</p>';

    const handleDonateClick = () => {
        navigate(`/donate/${campaign._id}`);
    };

    const renderUpdates = () =>
        !campaign.updates || campaign.updates.length === 0
            ? <p>No updates yet.</p>
            : campaign.updates.map((update, index) => (
                <div key={index} className="update-item">
                    <span className="update-date">{new Date(update.date).toLocaleDateString()}</span>
                    <p>{update.text}</p>
                </div>
            )).reverse();

    return (
        <div className="campaign-detail-page">
            <Header />

            <div className="detail-hero">
                <div className="detail-hero-content">
                    <h1>{campaign.title}</h1>
                    <span className={`detail-category ${campaign.category.toLowerCase().replace(/\s/g, '-')}`}>
                        {campaign.category}
                    </span>
                    <p className="owner-info">
                        Fundraiser created by <b>{campaign.ownerName || 'Unknown'}</b>
                        <span className="creation-date">
                            {" "} - Launched on {new Date(campaign.startDate).toLocaleDateString()}
                        </span>
                    </p>
                </div>
            </div>

            <div className="detail-main-content">
                <div className="detail-left-column">

                    <div className="image-container">
                        <img src={imageSource} alt={campaign.title} />
                    </div>

                    <div className="campaign-story">
                        <h2>The Full Story</h2>
                        <div dangerouslySetInnerHTML={{ __html: storyHtml }} />
                    </div>

                    {(campaign.ownerName || campaign.ownerEmail) && (
                        <div className="owner-contact-details">
                            <h3>Campaign Owner Contact</h3>
                            <p><strong>Name/Organization:</strong> {campaign.ownerName || 'N/A'}</p>
                            <p><strong>Email:</strong> <a href={`mailto:${campaign.ownerEmail}`}>{campaign.ownerEmail || 'N/A'}</a></p>
                            <small>Provided for trust & transparency.</small>
                        </div>
                    )}
                </div>

                {/* RIGHT COLUMN */}
                <div className="detail-right-column">

                    <div className="progress-widget">
                        <div className="progress-bar-detail-bg">
                            <div
                                className="progress-bar-detail"
                                style={{ width: `${percentage}%` }}
                            ></div>
                        </div>

                        <p className="progress-text">
                            ₹{currentAmount.toLocaleString()} raised of ₹{goal.toLocaleString()} goal
                        </p>

                        <p className="donors-count">
                            <i className="fas fa-users"></i> {campaign.donations ? campaign.donations.length : 0} Donors
                        </p>

                        <button className="btn-primary donate-detail-button" onClick={handleDonateClick}>
                            Donate Now
                        </button>

                        <div className="remaining-info">
                            <i className="fas fa-clock"></i>
                            {percentage >= 100 ? 'Goal Reached!' :
                                remainingDays > 0 ? `${remainingDays} days left` : 'Expired'}
                        </div>
                    </div>

                    <div className="share-widget">
                        <h3>Share This Campaign</h3>
                        <div className="social-buttons">
                            <button className="social-btn facebook"><i className="fab fa-facebook-f"></i> Share</button>
                            <button className="social-btn twitter"><i className="fab fa-twitter"></i> Tweet</button>
                            <button className="social-btn email"><i className="fas fa-envelope"></i> Email</button>
                        </div>
                    </div>

                    <div className="campaign-updates">
                        <h2>Campaign Updates ({campaign.updates ? campaign.updates.length : 0})</h2>
                        {renderUpdates()}
                    </div>

                </div>
            </div>

            <Footer />
        </div>
    );
};

export default CampaignDetail;
