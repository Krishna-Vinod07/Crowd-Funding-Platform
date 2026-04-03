import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/Header/Header.jsx';
import Footer from '../../components/Footer/Footer.jsx';
import './AdminDashboard.css'; 

// ================= DOCUMENT MODAL =================
const DocumentModal = ({ campaign, onClose }) => {
    if (!campaign) return null;

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <h3>Campaign Verification</h3>

                <p><strong>Title:</strong> {campaign.title}</p>
                <p><strong>Owner:</strong> {campaign.ownerName}</p>
                <p><strong>Email:</strong> {campaign.ownerEmail}</p>

                <hr />

                <h4>Verification Document</h4>
                <p><strong>Type:</strong> {campaign.documentType || 'N/A'}</p>

                {campaign.documentFile && (
                    <iframe
                        src={campaign.documentFile}
                        title="Verification Document"
                        width="100%"
                        height="350px"
                    />
                )}

                <hr />

                <h4>Bank Details</h4>
                <p><strong>Account Holder:</strong> {campaign.accountHolderName}</p>
                <p><strong>Bank:</strong> {campaign.bankName}</p>
                <p><strong>Account No:</strong> {campaign.accountNumber}</p>
                <p><strong>IFSC:</strong> {campaign.ifscCode}</p>

                <button className="action-button delete-button" onClick={onClose}>
                    Close
                </button>
            </div>
        </div>
    );
};

// ================= CAMPAIGN TABLE =================
const CampaignTable = ({ campaigns, handleDelete, handleUpdateStatus, navigate }) => {
    const [selectedCampaign, setSelectedCampaign] = useState(null);

    return (
        <div className="campaign-table-container">
            <h3>Campaign Review Management</h3>
            <p className="subtle-text">Review and manage platform campaigns.</p>

            <table>
                <thead>
                    <tr>
                        <th>Title</th>
                        <th>Creator</th>
                        <th>Goal / Raised</th>
                        <th>Status</th>
                        <th>Documents</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {campaigns.map(camp => (
                        <tr key={camp._id} className={camp.status === 'pending' ? 'pending-row' : ''}>
                            <td>{camp.title}</td>

                            <td className="creator-cell">
                                {camp.ownerName}<br />
                                <small>{camp.ownerEmail}</small>
                            </td>

                            <td>
                                ₹{new Intl.NumberFormat().format(camp.goal)} / 
                                <span className="raised-amount">
                                    ₹{new Intl.NumberFormat().format(camp.currentAmount)}
                                </span>
                            </td>

                            <td>
                                <span className={`status-badge status-${camp.status}`}>
                                    {camp.status.toUpperCase()}
                                </span>
                            </td>

                            <td>
                                {camp.documentType ? (
                                    <button
                                        className="action-button view-button"
                                        onClick={() => setSelectedCampaign(camp)}
                                    >
                                        View Docs
                                    </button>
                                ) : (
                                    <span className="subtle-text">No Docs</span>
                                )}
                            </td>

                            <td className="action-cell">
                                <button
                                    onClick={() => navigate(`/campaigns/${camp._id}`)}
                                    className="action-button view-button"
                                >
                                    View
                                </button>

                                <button
                                    onClick={() => handleDelete(camp._id)}
                                    className="action-button delete-button"
                                >
                                    Delete
                                </button>

                                <select
                                    value={camp.status}
                                    onChange={(e) => handleUpdateStatus(camp._id, e.target.value)}
                                    className={`status-select status-${camp.status}`}
                                >
                                    <option value="pending">Pending</option>
                                    <option value="active">Approve</option>
                                    <option value="rejected">Reject</option>
                                    <option value="completed">Completed</option>
                                </select>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {selectedCampaign && (
                <DocumentModal
                    campaign={selectedCampaign}
                    onClose={() => setSelectedCampaign(null)}
                />
            )}
        </div>
    );
};

// ================= DONATION REVIEW =================
const DonationReview = ({ donations, handleReview, loading }) => {
    if (loading) return <div className="loading-message">Fetching flagged transactions...</div>;
    if (donations.length === 0) return <div className="placeholder-content">No suspicious donations.</div>;

    return (
        <div className="campaign-table-container">
            <h3>Security & Risk Review</h3>

            <table>
                <thead>
                    <tr>
                        <th>Donor</th>
                        <th>Amount</th>
                        <th>Campaign</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {donations.map(don => (
                        <tr key={don._id}>
                            <td>{don.user?.name}</td>
                            <td>₹{don.donationAmount}</td>
                            <td>{don.campaign?.title}</td>
                            <td>
                                <button onClick={() => handleReview(don._id, 'approve')} className="action-button view-button">Approve</button>
                                <button onClick={() => handleReview(don._id, 'reject')} className="action-button delete-button">Reject</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

// ================= MAIN DASHBOARD =================
const AdminDashboard = ({ api }) => {
    const { user, token, isAuthenticated, loading: authLoading } = useAuth();
    const navigate = useNavigate();

    const [campaigns, setCampaigns] = useState([]);
    const [flaggedDonations, setFlaggedDonations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentView, setCurrentView] = useState('campaigns');

    const totalCampaigns = campaigns.length;
    const pendingCampaigns = campaigns.filter(c => c.status === 'pending').length;
    const totalRaised = campaigns.reduce((sum, c) => sum + (c.currentAmount || 0), 0);
    const flaggedCount = flaggedDonations.length;

    useEffect(() => {
        if (!authLoading && (!isAuthenticated || user?.role !== 'admin')) {
            navigate('/login');
        }
    }, [isAuthenticated, authLoading, user, navigate]);

    const fetchData = async () => {
        setLoading(true);

        const campRes = await fetch(`${api}/admin/campaigns`, {
            headers: { Authorization: `Bearer ${token}` },
        });
        const campData = await campRes.json();
        setCampaigns(campData);

        const donRes = await fetch(`${api}/admin/flagged-donations`, {
            headers: { Authorization: `Bearer ${token}` },
        });
        if (donRes.ok) setFlaggedDonations(await donRes.json());

        setLoading(false);
    };

    useEffect(() => {
        if (user?.role === 'admin') fetchData();
    }, [user]);

    const handleDelete = async (id) => {
        await fetch(`${api}/admin/campaigns/${id}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${token}` },
        });
        setCampaigns(campaigns.filter(c => c._id !== id));
    };

    const handleUpdateStatus = async (id, status) => {
        await fetch(`${api}/admin/campaigns/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ status }),
        });
        fetchData();
    };

    const handleReviewDonation = async (id, action) => {
        await fetch(`${api}/admin/review-donation/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ action }),
        });
        fetchData();
    };

    if (loading || authLoading) return <Header />;

    return (
        <>
            <Header />
            <div className="admin-dashboard-wrapper">

                <div className="admin-header-section">
                    <h1>Administration Dashboard</h1>
                    <p>Monitor campaigns, review transactions, and maintain platform integrity.</p>
                </div>

                <div className="admin-stats-grid">
                    <div className="stat-card">
                        <h2>{totalCampaigns}</h2>
                        <span>Total Campaigns</span>
                    </div>
                    <div className="stat-card warning">
                        <h2>{pendingCampaigns}</h2>
                        <span>Pending Reviews</span>
                    </div>
                    <div className="stat-card success">
                        <h2>₹{new Intl.NumberFormat().format(totalRaised)}</h2>
                        <span>Total Raised</span>
                    </div>
                    <div className="stat-card danger">
                        <h2>{flaggedCount}</h2>
                        <span>Flagged Donations</span>
                    </div>
                </div>

                <div className="dashboard-tabs professional-tabs">
                    <button
                        className={`tab-button large ${currentView === 'campaigns' ? 'active' : ''}`}
                        onClick={() => setCurrentView('campaigns')}
                    >
                        Campaign Management
                    </button>
                    <button
                        className={`tab-button large ${currentView === 'donations' ? 'active' : ''}`}
                        onClick={() => setCurrentView('donations')}
                    >
                        Security Review
                    </button>
                </div>

                {currentView === 'campaigns' && (
                    <CampaignTable
                        campaigns={campaigns}
                        handleDelete={handleDelete}
                        handleUpdateStatus={handleUpdateStatus}
                        navigate={navigate}
                    />
                )}

                {currentView === 'donations' && (
                    <DonationReview
                        donations={flaggedDonations}
                        handleReview={handleReviewDonation}
                        loading={loading}
                    />
                )}

            </div>
            <Footer />
        </>
    );
};

export default AdminDashboard;