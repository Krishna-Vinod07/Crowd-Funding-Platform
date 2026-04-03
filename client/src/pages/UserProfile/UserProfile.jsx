import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../../components/Header/Header';
import Footer from '../../components/Footer/Footer';
import './UserProfile.css'; 


const API_BASE_URL = 'http://localhost:5000/api'; 

const UserProfile = () => { 
    const { user, isAuthenticated, token } = useAuth(); 
    const navigate = useNavigate();

    const [createdCampaigns, setCreatedCampaigns] = useState([]);
    const [donatedCampaigns, setDonatedCampaigns] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Effect 1: Authentication Check & Redirect
    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/login');
        }
    }, [isAuthenticated, navigate]);

    // Effect 2: Data Fetching with Robust Error Handling
    useEffect(() => {
        // Ensure authentication is confirmed and token exists before fetching
        if (!isAuthenticated || !token) {
             setLoading(false);
             return;
        }

        const fetchDashboardData = async () => {
            setLoading(true);
            setError(null);
            
            try {
                const headers = {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`, // Pass the token for protected routes
                };
                
                // --- 1. Fetch Created Campaigns ---
                const createdResponse = await fetch(`${API_BASE_URL}/dashboard/created`, { headers });
                
                // Check for non-200 responses (e.g., 401, 403, 404)
                if (!createdResponse.ok) {
                    // This is key: read the backend error message if available
                    const errorData = await createdResponse.json().catch(() => ({ message: `Error ${createdResponse.status}` }));
                    throw new Error(errorData.message || `Failed to fetch created campaigns. Status: ${createdResponse.status}`);
                }
                const createdData = await createdResponse.json();
                setCreatedCampaigns(createdData);

                // --- 2. Fetch Donated Campaigns ---
                const donatedResponse = await fetch(`${API_BASE_URL}/dashboard/donated`, { headers });
                
                if (!donatedResponse.ok) {
                    const errorData = await donatedResponse.json().catch(() => ({ message: `Error ${donatedResponse.status}` }));
                    throw new Error(errorData.message || `Failed to fetch donated campaigns. Status: ${donatedResponse.status}`);
                }
                const donatedData = await donatedResponse.json();
                setDonatedCampaigns(donatedData);

            } catch (err) {
                console.error("Dashboard Data Fetch Error:", err);
                setError(`Data loading failed: ${err.message}. Check your console for details.`);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, [isAuthenticated, token]); 


    // --- Loading/Error UI ---

    if (loading) {
        return (
            <>
                <Header />
                <div className="user-profile-container" style={{ textAlign: 'center', color: 'white', marginTop: '50px' }}>
                    <h2>Loading Dashboard...</h2>
                    <p>Fetching your campaign and donation data.</p>
                </div>
                <Footer />
            </>
        );
    }

    if (error) {
         return (
            <>
                <Header />
                <div className="user-profile-container" style={{ textAlign: 'center', color: '#e74c3c', marginTop: '50px' }}>
                    <h2>🚨 Error Loading Data</h2>
                    <p>**{error}**</p>
                    <p>Please ensure your backend server is running and you are logged in correctly.</p>
                </div>
                <Footer />
            </>
        );
    }


    // --- Main Dashboard UI ---
    // (Ensure you import Link from 'react-router-dom' if not already)
    return (
        <>
            <Header />
            <div className="user-profile-container">
                <div className="profile-header">
                    <i className="fas fa-user-circle profile-avatar"></i>
                    <h1>Welcome Back, {user.name || 'User'}</h1> 
                    <p className="profile-email">**{user.email || 'No email provided'}**</p>
                </div>

                <div className="dashboard-grid">
                    {/* 1. Created Campaigns */}
                    <div className="dashboard-card created-campaigns">
                        <h2><i className="fas fa-hands-helping"></i> Created Campaigns ({createdCampaigns.length})</h2>
                        <ul>
                            {createdCampaigns.map(camp => (
                                <li key={camp._id}> 
                                    <Link to={`/campaigns/${camp._id}`}>{camp.title}</Link> 
                                    - **{camp.status}** (${camp.currentAmount.toLocaleString()} / ${camp.goal.toLocaleString()})
                                    <Link to={`/campaigns/${camp._id}/edit`} className="btn-small-secondary" style={{ marginLeft: '10px' }}>Edit</Link>
                                </li>
                            ))}
                            {createdCampaigns.length === 0 && <li>You haven't created any campaigns yet.</li>}
                        </ul>
                        <Link to="/start-fundraiser" className="btn-secondary">Start a New Fundraiser</Link>
                    </div>

                    {/* 2. Campaigns You've Donated To */}
                    <div className="dashboard-card donated-campaigns">
                        <h2><i className="fas fa-donate"></i> My Donations ({donatedCampaigns.length})</h2>
                        <ul>
                            {donatedCampaigns.map(campaignData => (
                                <li key={campaignData.campaignId}>
                                    Donated **${campaignData.totalDonated.toLocaleString()}** to: <Link to={`/campaigns/${campaignData.campaignId}`}>{campaignData.title}</Link>
                                </li>
                            ))}
                            {donatedCampaigns.length === 0 && <li>You haven't made any donations yet.</li>}
                        </ul>
                        <Link to="/#campaigns" className="btn-primary">Browse Campaigns</Link>
                    </div>

                    {/* 3. Account Settings/Details */}
                    <div className="dashboard-card account-details">
                        <h2><i className="fas fa-cog"></i> Account Details</h2>
                        <p><strong>User ID:</strong> {user.id}</p>
                        <p><strong>Email:</strong> {user.email}</p>
                        <p><strong>Joined:</strong> {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}</p> 
                        <button className="btn-small-secondary">Edit Profile Information</button>
                        <button className="btn-small-danger">Change Password</button>
                    </div>
                </div>
            </div>
            <Footer />
        </>
    );
};

export default UserProfile;