import React from 'react';
import './Footer.css'; // Import component-specific styles

const Footer = () => {
    return (
        <footer className="footer">
            <div className="footer-col footer-branding">
                <div className="logo">
                    <i className="fas fa-heart logo-icon"></i>
                    <span>HopeFund</span>
                </div>
                <p>Empowering hope and funding change through community-driven crowdfunding.</p>
            </div>
            <div className="footer-col">
                <h4>Quick Links</h4>
                <ul>
                    <li><a href="#">Home</a></li>
                    <li><a href="#campaigns">Campaigns</a></li>
                    <li><a href="#">Start a Fundraiser</a></li>
                    <li><a href="#about">About Us</a></li>
                </ul>
            </div>
            <div className="footer-col">
                <h4>Support</h4>
                <ul>
                    <li><a href="#">Help Center</a></li>
                    <li><a href="#">Privacy Policy</a></li>
                    <li><a href="#">Terms of Service</a></li>
                    <li><a href="#">Contact Us</a></li>
                </ul>
            </div>
            <div className="footer-col footer-connect">
                <h4>Connect With Us</h4>
                <div className="social-links">
                    <a href="#" aria-label="Facebook"><i className="fab fa-facebook-f"></i></a>
                    <a href="#" aria-label="Twitter"><i className="fab fa-twitter"></i></a>
                    <a href="#" aria-label="Instagram"><i className="fab fa-instagram"></i></a>
                    <a href="#" aria-label="LinkedIn"><i className="fab fa-linkedin-in"></i></a>
                </div>
            </div>
        </footer>
    );
};

export default Footer;