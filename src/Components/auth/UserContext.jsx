import React, { createContext, useState, useContext } from "react";
import api from "../../services/api";

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(false);

 const normalizeUser = (rawUser) => {
  if (!rawUser) return null;

  return {
    id: rawUser.id || 0,
    email: rawUser.email || "",
    firstName: rawUser.firstName || rawUser.first_name || "",
    lastName: rawUser.lastName || rawUser.last_name || "",
    isVerified: rawUser.isVerified || rawUser.isKycVerified || rawUser.verified || false,
    isProfileComplete: rawUser.isProfileComplete || rawUser.profileComplete || false,
    isPasswordSet: rawUser.isPasswordSet || rawUser.passwordSet || false,
    isPinSet: rawUser.isPinSet || rawUser.pinSet || false,
    isAdmin: rawUser.isAdmin || rawUser.admin || false,
  };
};

  const fetchUser = async (email) => {
  setLoading(true);
  try {
    console.log("Fetching user with email:", email);
    
    // parameter formats that the backend might expect
    let res;
    try {
      // email parameter
      res = await api.get("/get-user/", { params: { email } });
    } catch (err) {
      console.log("First attempt failed, trying with different parameter name");
      res = await api.get("/get-user/", { params: { user_email: email } });
    }
    
    console.log("User fetch response:", res.data);
    
    // Handle the actual response structure from your backend
    if (res.data?.user) {
      const normalizedUser = normalizeUser(res.data.user);
      setUser(normalizedUser);
      setIsAuthenticated(true);
      return normalizedUser;
    } else if (res.data?.email) {
      const minimalUser = {
        id: res.data.id || 0, // Use actual ID if available
        email: res.data.email,
        firstName: res.data.first_name || "",
        lastName: res.data.last_name || "",
        isVerified: res.data.verified || false,
      };
      
      const normalizedUser = normalizeUser(minimalUser);
      setUser(normalizedUser);
      setIsAuthenticated(true);
      return normalizedUser;
    } else {
      console.warn("User fetch successful but no user data found:", res.data);
      setUser(null);
      setIsAuthenticated(false);
      return null;
    }
  } catch (err) {
    console.error("Error fetching user:", err);
    setUser(null);
    setIsAuthenticated(false);
    
    // Provide more specific error message
    if (err.response?.status === 404) {
      throw new Error("User not found with this email");
    } else if (err.response?.status === 401) {
      throw new Error("Authentication failed. Please login again.");
    } else {
      throw new Error("Failed to fetch user data. Please try again.");
    }
  } finally {
    setLoading(false);
  }
};

  const login = (userData) => {
    const normalizedUser = normalizeUser(userData);
    setUser(normalizedUser);
    setIsAuthenticated(true);
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (err) {
      console.warn("Logout request failed");
    } finally {
      setUser(null);
      setIsAuthenticated(false);
    }
  };

  const value = {
    user,
    isAuthenticated,
    loading,
    login,
    logout,
    fetchUser,
    setUser,
  };

  return (
    <UserContext.Provider value={value}>{children}</UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) throw new Error("useUser must be used within a UserProvider");
  return context;
};