import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

// Import necessary components and context
// CORRECTED PATHS: Reverting to two levels up (../../) based on standard src/pages/Auth structure
import { useAuth } from '../../context/AuthContext'; 
import Header from '../../components/Header/Header';
import Footer from '../../components/Footer/Footer';

// Assuming these styles are defined externally
import './Auth.css'; // Correctly placed next to Login.jsx
import '../../components/Common/global.css'; // Corrected path to common styles


/**
 * Reusable API Fetch function
 * Handles error checking and returns parsed JSON or throws an error.
 */
const fetchApi = async (baseUrl, endpoint, options = {}) => {
    const response = await fetch(`${baseUrl}/${endpoint}`, options);

    if (!response.ok) {
        const contentType = response.headers.get("content-type");
        let errorMsg = `API Error: ${response.statusText}`;

        if (contentType && contentType.includes("application/json")) {
            const errorBody = await response.json();
            errorMsg = errorBody.msg || errorMsg;
        } else {
            const errorText = await response.text();
            errorMsg = errorText || errorMsg;
        }
        
        throw new Error(errorMsg);
    }

    if (response.status !== 204) {
        return response.json();
    }
    // Return an empty object for 204 No Content responses
    return {};
};


/**
 * Login component for user authentication.
 * Handles form submission, API call, context login, and role-based redirection.
 * @param {object} props - Component props.
 * @param {string} props.api - The base URL for the backend API.
 */
const Login = ({ api }) => { 
    const navigate = useNavigate();
    const { login } = useAuth(); 
    
    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });
    const [loginError, setLoginError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prevData => ({
            ...prevData,
            [name]: value,
        }));
        setLoginError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoginError('');

        if (!formData.email || !formData.password) {
            setLoginError("Please enter both email and password.");
            return;
        }

        setLoading(true);

        try {
            // --- API Call to Backend Login Endpoint ---
            const data = await fetchApi(api, 'users/login', { 
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });
            
            // On successful login, the backend should return token, userId (_id), and user details (including role)
            if (data.token && data._id) {
                // Determine user role (check data.role first, then data.user.role)
                const userRole = data.role || (data.user && data.user.role);
                
                const userData = {
                    // Assuming the backend returns name and email at the top level or via a user object
                    name: data.name || (data.user && data.user.name), 
                    email: data.email || (data.user && data.user.email),
                    role: userRole // CRITICAL: Include role in the userData object
                };
                
                // Success: Store token, user ID, and user details in context and localStorage
                login(data.token, data._id, userData); 

                // CRITICAL: Implement Role-Based Redirection
                if (userRole === 'admin') {
                    navigate('/admin/dashboard'); // Redirect Admin
                } else {
                    navigate('/dashboard'); // Redirect Regular User
                }

            } else {
                setLoginError("Login failed: Did not receive expected token or ID.");
            }
        
        } catch (error) {
            console.error("Login API Error:", error);
            // Display the specific error message from the backend (e.g., 'Invalid Credentials')
            setLoginError(error.message || "An unexpected error occurred. Check server console.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page-container">
            <Header />
            <div className="auth-content-wrapper">
                <form className="auth-form" onSubmit={handleSubmit}>
                    <h2>Login to HopeFund</h2>
                    <p className="subtitle">Welcome back! Sign in to manage your campaigns and donations.</p>
                    
                    {loginError && <div className="error-alert">{loginError}</div>}

                    {/* Email Group */}
                    <div className="form-group">
                        <label htmlFor="email">Email Address</label>
                        <input
                            type="email" id="email" name="email"
                            value={formData.email} onChange={handleChange}
                            required placeholder="your.email@example.com"
                        />
                    </div>

                    {/* Password Group */}
                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <input
                            type="password" id="password" name="password"
                            value={formData.password} onChange={handleChange}
                            required placeholder="********"
                        />
                    </div>

                    <div className="forgot-password-link">
                        <Link to="/forgot-password">Forgot Password?</Link>
                    </div>

                    <button type="submit" className="btn-primary auth-button" disabled={loading}>
                        {loading ? 'Logging In...' : 'Login'}
                    </button>
                    
                    <div className="auth-footer-link">
                        Don't have an account? <Link to="/signup">Sign Up here.</Link>
                    </div>
                </form>
            </div>
            <Footer />
        </div>
    );
};

export default Login;