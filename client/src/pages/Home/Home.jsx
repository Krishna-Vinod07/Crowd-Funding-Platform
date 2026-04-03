import React, { useState, useEffect } from 'react'; // 👈 ADDED: useState and useEffect
import { Link } from 'react-router-dom';
import Header from '../../components/Header/Header';
import Footer from '../../components/Footer/Footer';
import CampaignCard from '../../components/CampaignCard/CampaignCard';
import './Home.css';
import '../../components/Common/global.css';

// *** CRITICAL IMAGE IMPORTS from your assets folder ***
import HeroBackground from '../../assets/header.png'; 
import MedicalCampaignImage from '../../assets/medical.png'; 
import EducationCampaignImage from '../../assets/education.png'; 
import BusinessCampaignImage from '../../assets/business.png'; 
import BanJirCampaignImage from '../../assets/Banjir.png'; 
// *********************************************************

// --- API Configuration ---
const API_URL = 'http://localhost:5000/api/campaigns'; // API endpoint to fetch all campaigns

// --- ASSET MAPPING OBJECT for CampaignCard ---
const CAMPAIGN_IMAGE_MAP = {
    Medical: MedicalCampaignImage,
    Education: EducationCampaignImage,
    Business: BusinessCampaignImage,
    Social: BanJirCampaignImage,
    Emergency: BanJirCampaignImage, 
};


// *** THE MAIN HOME FUNCTIONAL COMPONENT ***
const Home = () => {
    // 1. State for data fetching
    const [campaigns, setCampaigns] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // 2. Fetch data on component mount
    useEffect(() => {
        const fetchCampaigns = async () => {
            try {
                const response = await fetch(API_URL);
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || 'Failed to fetch campaigns.');
                }
                
                // Use the real API data here
                setCampaigns(data); 
            } catch (err) {
                console.error("API Fetch Error:", err);
                setError(err.message || "Could not connect to the API.");
            } finally {
                setLoading(false);
            }
        };

        fetchCampaigns();
    }, []); // Run once on mount

    // Define the gradient and use the imported image variable
    const heroStyle = {
        backgroundImage: `
            linear-gradient(to bottom, rgba(12, 26, 64, 0.9), rgba(20, 42, 96, 0.8)), 
            url(${HeroBackground})
        `,
    };
    
    // 3. Render logic for the Campaigns Section
    const renderCampaigns = () => {
        if (loading) {
            return <div className="loading-spinner"><p>Loading featured campaigns...</p></div>;
        }
        if (error) {
            return <p className="error-message">Error fetching campaigns: {error}</p>;
        }
        if (campaigns.length === 0) {
            return <p>No active campaigns found. Start one today!</p>;
        }

        return (
            <div className="campaign-grid">
                {campaigns.map(campaign => (
                    <CampaignCard 
                        key={campaign._id} // 👈 Solves the React warning with unique IDs
                        campaign={campaign} 
                        imageMap={CAMPAIGN_IMAGE_MAP}
                    />
                ))}
            </div>
        );
    };


    return (
        <>
            <Header />
            
            {/* --- 1. Hero Section --- */}
            <section className="hero-section" style={heroStyle}>
                <div className="hero-content">
                    <h1>Empower Hope, <br/><span className="highlight">Fund Change</span></h1>
                    <p>Join our global community of donors and creators working together to make impactful change, one campaign at a time.</p>
                    <div className="hero-actions">
                        <a href="#campaigns" className="btn-primary">
                            Browse Campaigns <i className="fas fa-arrow-right"></i>
                        </a>
                        <Link to="/start-fundraiser" className="btn-secondary">
                            Start a Fundraiser
                        </Link>
                    </div>
                </div>
                <div className="hero-stats">
                    <div className="stat">
                        <span className="stat-number">$12.5M+</span>
                        <span className="stat-label">Raised to Date</span>
                    </div>
                    <div className="stat">
                        <span className="stat-number">4,200+</span>
                        <span className="stat-label">Active Campaigns</span>
                    </div>
                    <div className="stat">
                        <span className="stat-number">85K+</span>
                        <span className="stat-label">Community Donors</span>
                    </div>
                </div>
            </section>
            
            {/* --- 2. Cause Categories Section (Choose Your Cause - Using Font Awesome) --- */}
            <section className="cause-section" id="causes">
                <h2>Choose Your Cause</h2>
                <p className="subtitle">Support what matters most to you</p>
                <div className="cause-grid">
                    <div className="cause-card">
                        <div className="icon-circle">
                            <i className="fas fa-stethoscope"></i> 
                        </div>
                        <h3>Medical Emergencies</h3>
                        <p>Help save lives with urgent medical support</p>
                    </div>
                    <div className="cause-card">
                        <div className="icon-circle">
                            <i className="fas fa-graduation-cap"></i> 
                        </div>
                        <h3>Education</h3>
                        <p>Empower dreams through quality education</p>
                    </div>
                    <div className="cause-card">
                        <div className="icon-circle">
                            <i className="fas fa-rocket"></i> 
                        </div>
                        <h3>Business Startups</h3>
                        <p>Fuel innovation and entrepreneurship</p>
                    </div>
                    <div className="cause-card">
                        <div className="icon-circle">
                            <i className="fas fa-hands-helping"></i> 
                        </div>
                        <h3>Social Causes</h3>
                        <p>Create positive change in communities</p>
                    </div>
                </div>
            </section>

            {/* --- 3. Campaigns Section (Featured Campaigns) --- */}
            <section className="campaign-section" id="campaigns">
                <h2>Featured Campaigns</h2>
                <p className="subtitle">High-impact campaigns needing your support now.</p>
                {renderCampaigns()} {/* 👈 Render the data based on API response */}
            </section>

            {/* --- 4. About Us Section --- */}
            <section className="about-section" id="about">
                <h2>About HopeFund</h2>
                <p className="about-intro">
                    HopeFund is a global crowdfunding platform dedicated to empowering individuals and organizations to raise funds for their causes. We believe in the power of community to create lasting positive change worldwide.
                </p>
                <div className="about-grid">
                    <div className="about-card">
                        <i className="icon-circle fas fa-heart"></i>
                        <h3>Compassionate Mission</h3>
                        <p>We believe in the power of collective giving to transform lives and communities.</p>
                    </div>
                    <div className="about-card">
                        <i className="icon-circle fas fa-users"></i>
                        <h3>Strong Community</h3>
                        <p>Join thousands of donors and fundraisers making a real difference every day.</p>
                    </div>
                    <div className="about-card">
                        <i className="icon-circle fas fa-bullseye"></i>
                        <h3>Transparent Goals</h3>
                        <p>Every campaign is verified and tracked to ensure your donations make an impact.</p>
                    </div>
                    <div className="about-card">
                        <i className="icon-circle fas fa-chart-line"></i>
                        <h3>Proven Results</h3>
                        <p>Over $2.5M raised and counting, changing lives one campaign at a time.</p>
                    </div>
                </div>
            </section>

            {/* --- 5. Impact Section --- */}
            <section className="impact-section">
                <h2>Our Impact in Numbers</h2>
                <div className="impact-grid">
                    <div className="stat">
                        <span className="stat-number">10,000+</span>
                        <span className="stat-label">Successful Campaigns</span>
                    </div>
                    <div className="stat">
                        <span className="stat-number">50,000+</span>
                        <span className="stat-label">Generous Donors</span>
                    </div>
                    <div className="stat">
                        <span className="stat-number">100+</span>
                        <span className="stat-label">Countries Reached</span>
                    </div>
                </div>
            </section>
            
            <Footer />
        </>
    );
};

export default Home;