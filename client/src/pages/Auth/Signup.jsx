import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Header from '../../components/Header/Header';
import Footer from '../../components/Footer/Footer';
import './Auth.css';
import '../../components/Common/global.css';

// --- Configuration ---
const API_URL = 'http://localhost:5000/api'; 

// Reusable API Fetch function to handle server errors gracefully (same as previous fix)
const fetchApi = async (endpoint, options = {}) => {
    const response = await fetch(`${API_URL}/${endpoint}`, options);

    if (!response.ok) {
        const contentType = response.headers.get("content-type");
        let errorMsg = `API Error: ${response.statusText}`;

        if (contentType && contentType.includes("application/json")) {
            // Attempt to read specific error message from JSON body
            const errorBody = await response.json();
            errorMsg = errorBody.msg || errorMsg;
        } else {
            // Read as plain text if not JSON (prevents SyntaxError)
            const errorText = await response.text();
            errorMsg = errorText || errorMsg;
        }
        
        throw new Error(errorMsg);
    }

    if (response.status !== 204) {
        return response.json();
    }
};


const Signup = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
    });
    const [signupError, setSignupError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prevData => ({
            ...prevData,
            [name]: value,
        }));
        setSignupError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSignupError('');

        // --- Frontend Validation ---
        if (formData.password !== formData.confirmPassword) {
            setSignupError("Passwords do not match.");
            return;
        }
        if (formData.password.length < 6) {
             setSignupError("Password must be at least 6 characters long.");
             return;
        }
        
        setLoading(true);

        try {
            // --- API Call to Backend Registration Endpoint ---
            const data = await fetchApi('users/register', { 
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: formData.name,
                    email: formData.email,
                    password: formData.password,
                }),
            });

            // On successful registration, the backend should return token and userId
            if (data.token && data._id) {
                // Optionally log the user in immediately (or just redirect to login)
                // localStorage.setItem('token', data.token);
                // localStorage.setItem('userId', data.userId);

                alert("Registration successful! You can now log in.");
                navigate('/login'); 
            } else {
                 // Should not happen if the backend works correctly, but handles unexpected responses
                 setSignupError("Registration failed: Did not receive expected response.");
            }

        } catch (error) {
            console.error("Signup API Error:", error);
            // Display the specific error message from the backend
            setSignupError(error.message || "An unexpected error occurred. Check server console.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page-container">
            <Header />
            <div className="auth-content-wrapper">
                <form className="auth-form" onSubmit={handleSubmit}>
                    <h2>Create Your HopeFund Account</h2>
                    <p className="subtitle">Join our community to start a fundraiser or track your impact.</p>
                    
                    {signupError && <div className="error-alert">{signupError}</div>}

                    {/* Form Groups remain the same */}
                    <div className="form-group">
                        <label htmlFor="name">Full Name</label>
                        <input
                            type="text" id="name" name="name"
                            value={formData.name} onChange={handleChange}
                            required placeholder="John Doe"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="email">Email Address</label>
                        <input
                            type="email" id="email" name="email"
                            value={formData.email} onChange={handleChange}
                            required placeholder="your.email@example.com"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <input
                            type="password" id="password" name="password"
                            value={formData.password} onChange={handleChange}
                            required placeholder="Minimum 6 characters"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="confirmPassword">Confirm Password</label>
                        <input
                            type="password" id="confirmPassword" name="confirmPassword"
                            value={formData.confirmPassword} onChange={handleChange}
                            required placeholder="Re-enter password"
                        />
                    </div>

                    <button type="submit" className="btn-primary auth-button" disabled={loading}>
                        {loading ? 'Signing Up...' : 'Sign Up'}
                    </button>
                    
                    <div className="auth-footer-link">
                        Already have an account? <Link to="/login">Log In here.</Link>
                    </div>
                </form>
            </div>
            <Footer />
        </div>
    );
};

export default Signup;