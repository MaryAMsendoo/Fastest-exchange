import React, { createContext, useState, useContext, useCallback } from "react";
import api, { TokenManager } from "../../services/api";

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchUser = useCallback(async (email) => {
    setLoading(true);
    try {
      console.log("Fetching user with email:", email);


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
        setUser(res.data);
        setIsAuthenticated(true);
        TokenManager.setUserEmail(email);
        return res.data;
      } else {
        console.warn("User fetch successful but no user data found:", res.data);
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
  }, [setLoading, setUser, setIsAuthenticated]);

  const login = useCallback((userData) => {
    if (userData) {
      setUser(userData);
      if (userData.email) {
        TokenManager.setUserEmail(userData.email);
      }
    }
    setIsAuthenticated(true);
  }, [setUser, setIsAuthenticated]);

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout");
    } catch (err) {
      console.warn("Logout request failed");
    } finally {
      TokenManager.clear();
      setUser(null);
      setIsAuthenticated(false);
    }
  }, [setUser, setIsAuthenticated]);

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