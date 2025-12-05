import React, { createContext, useState, useContext, useCallback, useEffect } from "react";
import api, { TokenManager } from "../../services/api";
import { toastInfo } from "../../services/toastService";

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = TokenManager.getAccessToken();
    const userData = localStorage.getItem('fastest_user');
    
    if (token) {
      setIsAuthenticated(true);
      if (userData) {
        try {
          setUser(JSON.parse(userData));
        } catch {
          setUser(null);
        }
      }
    } else {
      setIsAuthenticated(false);
      setUser(null);
    }
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      console.log('Token expired, updating context...');
      setIsAuthenticated(false);
      setUser(null);
    };

    window.addEventListener('unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('unauthorized', handleUnauthorized);
    };
  }, []);

  const fetchUser = useCallback(async (email) => {
    if (!email) {
      console.warn("fetchUser called without email");
      return null;
    }
    
    setLoading(true);
    try {
      const res = await api.get("/get-user/", { params: { email } });

      if (res.data?.user) {
        const hasPin = Boolean(res.data?.user?.has_pin ?? res.data?.has_pin);

        setUser(res.data);
        setIsAuthenticated(true);
        localStorage.setItem('fastest_user', JSON.stringify(res.data));
        TokenManager.setUserEmail(email);

        if (!hasPin && typeof window !== "undefined") {
          const alreadyOnCreatePin = window.location?.pathname?.includes("/create-pin");

          if (!alreadyOnCreatePin) {
            toastInfo("Please create your PIN to continue.");

            const pinToken =
              res.data?.user?.pin_token ||
              res.data?.pin_token ||
              res.data?.user?.create_pin_token ||
              res.data?.create_pin_token ||
              res.data?.user?.pinToken ||
              res.data?.pinToken;

            const params = new URLSearchParams();
            if (pinToken) params.set("token", pinToken);
            if (email) params.set("email", email);

            const destination = params.toString()
              ? `/dashboard/create-pin?${params.toString()}`
              : "/dashboard/create-pin";

            setTimeout(() => {
              window.location.href = destination;
            }, 400);
          }
        }

        return res.data;
      } else {
        console.warn("User fetch successful but no user data found:", res.data);
        setIsAuthenticated(false);
        return null;
      }
    } catch (err) {
      setUser(null);
      setIsAuthenticated(false);
      localStorage.removeItem('fastest_user');

      if (err.response?.status === 401) {
        TokenManager.clear();
        throw new Error("Authentication failed. Please login again.");
      } else {
        throw new Error("Failed to fetch user data. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback((userData) => {
    if (userData) {
      setUser(userData);
      localStorage.setItem('fastest_user', JSON.stringify(userData));
      if (userData.email) {
        TokenManager.setUserEmail(userData.email);
      }
    }
    setIsAuthenticated(true);
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      // Ignore errors - logout should always succeed locally
    } finally {
      TokenManager.clear();
      localStorage.removeItem('fastest_user');
      setUser(null);
      setIsAuthenticated(false);
    }
  }, []);

  // Refresh user data on demand (can be called after important actions)
  const refreshUser = useCallback(async () => {
    const email = TokenManager.getUserEmail();
    if (!email || !isAuthenticated) return null;
    
    try {
      const res = await api.get("/get-user/", { params: { email } });
      if (res?.data?.user) {
        setUser(res.data);
        localStorage.setItem('fastest_user', JSON.stringify(res.data));
        return res.data;
      }
    } catch (err) {
      if (err?.response?.status === 401) {
        TokenManager.clear();
        window.dispatchEvent(new Event('unauthorized'));
        setIsAuthenticated(false);
        setUser(null);
      }
    }
    return null;
  }, [isAuthenticated]);

  const value = {
    user,
    isAuthenticated,
    loading,
    login,
    logout,
    fetchUser,
    refreshUser,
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