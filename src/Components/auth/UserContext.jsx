import React, { createContext, useState, useContext, useEffect } from 'react';
import { TokenManager } from '../../services/api';

// Create the context
const UserContext = createContext();

// Helper to safely parse JSON from localStorage
const getStoredUser = () => {
  try {
    const raw = localStorage.getItem('user');
    if (!raw || raw === 'undefined' || raw === 'null') return null;
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to parse user from localStorage:', err);
    return null;
  }
};

// Create a provider component
export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(getStoredUser);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Initialize from TokenManager on mount
  useEffect(() => {
    TokenManager.loadFromStorage();
    const accessToken = TokenManager.getAccessToken();
    setIsAuthenticated(!!accessToken);
  }, []);

  // Login function - now uses TokenManager
  const login = (userData, authTokens = null) => {
    try {
      if (userData) {
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
      }
      
      if (authTokens) {
        const { access, refresh } = authTokens;
        TokenManager.setTokens(access, refresh);
      }
      
      setIsAuthenticated(true);
      return true;
    } catch (err) {
      console.error('Login failed:', err);
      return false;
    }
  };

  // Logout function - clears everything
  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    
    // Clear all stored data using TokenManager
    TokenManager.clear();
    
    // Clear user data
    localStorage.removeItem('user');
    localStorage.removeItem('signup_email');
    localStorage.removeItem('signupData');
  };

  // Update user data
  const updateUser = (updatedUserData) => {
    try {
      const newUserData = { ...user, ...updatedUserData };
      setUser(newUserData);
      localStorage.setItem('user', JSON.stringify(newUserData));
      return newUserData;
    } catch (err) {
      console.error('Failed to update user data:', err);
      return null;
    }
  };

  // Update tokens
  const updateTokens = (newTokens) => {
    try {
      const { access, refresh } = newTokens;
      TokenManager.setTokens(access, refresh);
      return true;
    } catch (err) {
      console.error('Failed to update tokens:', err);
      return false;
    }
  };

  // Get current tokens from TokenManager
  const getTokens = () => {
    return {
      accessToken: TokenManager.getAccessToken(),
      refreshToken: TokenManager.getRefreshToken()
    };
  };

  // Check if user has completed specific steps
  const hasCompletedStep = (step) => {
    if (!user) return false;
    
    const stepChecks = {
      password: user.isPasswordSet,
      profile: user.isProfileComplete,
      pin: user.isPinSet,
      kyc: user.isKycVerified,
      complete: user.isSetupComplete
    };
    
    return stepChecks[step] || false;
  };

  // Get authentication headers for API calls
  const getAuthHeaders = () => {
    const accessToken = TokenManager.getAccessToken();
    if (!accessToken) return {};
    
    return {
      Authorization: `Bearer ${accessToken}`,
    };
  };

  const value = {
    // State
    user,
    isAuthenticated,
    
    // Actions
    login,
    logout,
    updateUser,
    updateTokens,
    
    // Helpers
    hasCompletedStep,
    getAuthHeaders,
    getTokens,
    
    // Direct setters (use with caution)
    setUser: (userData) => {
      setUser(userData);
      if (userData) {
        localStorage.setItem('user', JSON.stringify(userData));
      } else {
        localStorage.removeItem('user');
      }
    }
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
};

// Hook to use the context
export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) throw new Error('useUser must be used within a UserProvider');
  return context;
};