import React, { useState } from 'react'; // 👈 ADDED useState
import { Link, useNavigate } from 'react-router-dom'; // 👈 ADDED useNavigate
import { useAuth } from '../../context/AuthContext'; // 👈 IMPORT AuthContext
import './Header.css'; 
import '../../components/Common/global.css'; 

// Using FontAwesome for icons, make sure to include it in your project setup.

const Header = () => {
    // Use the custom hook to get auth state and functions
    const { isAuthenticated, user, logout } = useAuth(); 
    const navigate = useNavigate();
    // State to control the visibility of the dropdown menu
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    const handleLogout = () => {
        logout();
        setIsDropdownOpen(false); // Close dropdown
        navigate('/'); // Redirect to home page after logout
    };

    const toggleDropdown = () => {
        setIsDropdownOpen(!isDropdownOpen);
    };

    return (
        <header className="header">
            <div className="logo">
                <i className="fas fa-heart logo-icon"></i>
                <span>HopeFund</span>
            </div>
            <nav className="nav">
                <Link to="/">Home</Link>
                <a href="#campaigns">Campaigns</a>
                <Link to="/start-fundraiser">Start a Fundraiser</Link>
                <a href="#about">About</a>
            </nav>
            
            {/* 🎯 Dynamic Button/User Icon */}
            {isAuthenticated ? (
                // --- Logged In State: User Icon with Dropdown ---
                <div className="user-menu">
                    {/* User Icon/Avatar - Click to toggle dropdown */}
                    <button className="user-icon-btn" onClick={toggleDropdown}>
                        {/* Using a generic user icon, replace with avatar image if available */}
                        <i className="fas fa-user-circle"></i>
                    </button>
                    
                    {/* Dropdown Menu */}
                    {isDropdownOpen && (
                        <div className="dropdown-content">
                            {/* Profile Link */}
                            <Link 
                                to="/profile" 
                                onClick={() => setIsDropdownOpen(false)} // Close on click
                                className="dropdown-item profile-name"
                            >
                                <i className="fas fa-user-tie"></i> {user.name || 'My Profile'}
                            </Link>
                            
                            {/* Dashboard Link */}
                            <Link 
                                to="/dashboard" 
                                onClick={() => setIsDropdownOpen(false)} // Close on click
                                className="dropdown-item"
                            >
                                <i className="fas fa-tachometer-alt"></i> Dashboard
                            </Link>

                            {/* Logout Link */}
                            <button onClick={handleLogout} className="dropdown-item logout-btn">
                                <i className="fas fa-sign-out-alt"></i> Logout
                            </button>
                        </div>
                    )}
                </div>
            ) : (
                // --- Logged Out State: Login/Sign Up Button ---
                <Link to="/login" className="btn-primary">
                    Login / Sign Up
                </Link>
            )}
        </header>
    );
};

export default Header;