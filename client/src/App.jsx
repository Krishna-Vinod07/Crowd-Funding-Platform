import React from 'react';

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import { AuthProvider } from './context/AuthContext'; 


import { API_URL } from './api'; 

import Home from './pages/Home/Home';
import Donation from './pages/Donation/Donation';
import StartFundraiser from './pages/StartFundraiser/StartFundraiser';
import CampaignDetail from './pages/CampaignDetail/CampaignDetail';
import Payment from './pages/Payment/Payment';
import Confirmation from './pages/Confirmation/Confirmation';
import Login from './pages/Auth/Login';
import Signup from './pages/Auth/Signup';
import UserProfile from './pages/UserProfile/UserProfile'; 
import AdminDashboard from './pages/AdminDashboard/AdminDashboard.jsx';


function App() {
    console.log("Frontend connected to API:", API_URL);  // ⭐ Shows URL is working

    return (
        <Router>
            {/* 🎯 Wrap the entire application with AuthProvider to share state */}
            <AuthProvider> 
                <Routes>

                    {/* 1. Primary Pages */}
                    <Route path="/" element={<Home api={API_URL} />} />
                    <Route path="/start-fundraiser" element={<StartFundraiser api={API_URL} />} />
                    
                    {/* 2. Authentication Pages */}
                    <Route path="/login" element={<Login api={API_URL} />} />
                    <Route path="/signup" element={<Signup api={API_URL} />} />

                    {/* 3. User Dashboard Pages (New) */}
                    {/* Both paths can point to the same component */}
                    <Route path="/profile" element={<UserProfile api={API_URL} />} /> 
                    <Route path="/dashboard" element={<UserProfile api={API_URL} />} />
                    <Route path="/admin/dashboard" element={<AdminDashboard api={API_URL} />} />

                    {/* 4. Campaign Detail */}
                    <Route path="/campaigns/:campaignId" element={<CampaignDetail />} />

                    {/* 5. Donation Flow */}
                    <Route path="/donate/:campaignId/confirmation" element={<Confirmation api={API_URL} />} />
                    <Route path="/donate/:campaignId/payment" element={<Payment api={API_URL} />} />
                    <Route path="/donate/:campaignId" element={<Donation api={API_URL} />} />


                    {/* 6. Fallback 404 Route */}
                    <Route
                        path="*"
                        element={
                            <h1 style={{ color: 'white', textAlign: 'center', marginTop: '100px' }}>
                                404 Page Not Found
                            </h1>
                        }
                    />

                </Routes>
            </AuthProvider>
        </Router>
    );
}

export default App;