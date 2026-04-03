import React, { createContext, useState, useEffect, useContext } from 'react';

// IMPORTANT: Define your API base URL
const API_BASE_URL = 'http://localhost:5000/api'; 

// Create the Context
const AuthContext = createContext();

// Custom hook to use the Auth context
export const useAuth = () => {
    return useContext(AuthContext);
};

// Provider component
// NOTE: Renamed file to .jsx as per previous advice.
export const AuthProvider = ({ children }) => {
    // 1. State to hold user data and login status
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [token, setToken] = useState(null); // 🎯 NEW: Store token in state
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // 🎯 NEW: Function to fetch user details from the server using the token
    const fetchUserDetails = async (current_token) => {
        if (!current_token) {
            return null;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/users/profile`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${current_token}`,
                },
            });

            if (!response.ok) {
                // If 401 Unauthorized, the token is invalid/expired
                throw new Error('Token validation failed');
            }

            const data = await response.json();
            return data;
            
        } catch (error) {
            console.error('Failed to fetch user profile:', error.message);
            // If the fetch fails, force a logout to clear the bad token
            logout(); 
            return null;
        }
    };

    // 2. Load authentication status and user data from localStorage on mount
    useEffect(() => {
        const storedToken = localStorage.getItem('token');
        const storedUserId = localStorage.getItem('userId');
        
        const initializeAuth = async () => {
            if (storedToken && storedUserId) {
                // 🎯 CRITICAL: Validate token and fetch actual user data
                const userData = await fetchUserDetails(storedToken);

                if (userData) {
                    setIsAuthenticated(true);
                    setToken(storedToken);
                    // 🎯 Set the real data fetched from the API
                    setUser(userData); 
                } else {
                    // Token existed but was invalid/expired, logout handled in fetchUserDetails
                    setIsAuthenticated(false);
                }
            }
            setLoading(false);
        };

        initializeAuth();
        // The dependency array is intentionally empty to run only once on mount
    }, []);

    // 3. Login function
    const login = (newToken, userId, userData = {}) => {
        localStorage.setItem('token', newToken);
        localStorage.setItem('userId', userId);
        setIsAuthenticated(true);
        setToken(newToken);
        // 🎯 Use the full user data returned from the login API call
        setUser({ 
            ...userData, // Includes name, email, etc.
            id: userId 
        }); 
    };

    // 4. Logout function
    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('userId');
        setIsAuthenticated(false);
        setToken(null);
        setUser(null);
        // Note: You should redirect the user to '/' or '/login' after logout in the component using useAuth()
    };

    const value = {
        isAuthenticated,
        user,
        token, // 🎯 Expose token
        loading,
        login,
        logout,
        fetchUserDetails // Optionally expose for manual refresh
    };

    // While loading, you might show a full-page spinner (optional)
    if (loading) return <div></div>; 

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};