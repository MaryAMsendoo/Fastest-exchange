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
    setLoading(true);
    try {
      let res;
      try {
        res = await api.get("/get-user/", { params: { email } });
      } catch {
        res = await api.get("/get-user/", { params: { user_email: email } });
      }

      if (res.data?.user) {
        const hasPin = Boolean(res.data?.user?.has_pin ?? res.data?.has_pin);

        setUser(res.data);
        setIsAuthenticated(true);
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

      if (err.response?.status === 401) {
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

  // Poll backend to determine login status periodically (every 20 seconds)
  // The instructions asked to "run this endpoint always... after 20 seconds" —
  // we implement this by starting a timer 20s after authentication and then
  // repeating the call every 20s until the user logs out.
  useEffect(() => {
    let pollInterval = null;
    let pollTimeout = null;

    const startPolling = (email) => {
      // first check will happen after 20 seconds, then every 20 seconds
      pollTimeout = setTimeout(async () => {
        try {
          // Reuse existing fetch logic but without changing global loading state
          let res;
          try {
            res = await api.get("/get-user/", { params: { email } });
          } catch {
            res = await api.get("/get-user/", { params: { user_email: email } });
          }

          if (res?.data?.user) {
            setUser(res.data);
            setIsAuthenticated(true);
          } else {
            // If there is no user, consider the session invalid
            setIsAuthenticated(false);
            setUser(null);
          }
        } catch (err) {
          // If unauthorized, cleanup token and dispatch unauthorized event
          if (err?.response?.status === 401) {
            TokenManager.clear();
            window.dispatchEvent(new Event('unauthorized'));
            setIsAuthenticated(false);
            setUser(null);
          }
        }

        // set an interval to repeat checks every 20s
        pollInterval = setInterval(async () => {
          try {
            let res;
            try {
              res = await api.get("/get-user/", { params: { email } });
            } catch {
              res = await api.get("/get-user/", { params: { user_email: email } });
            }

            if (res?.data?.user) {
              setUser(res.data);
              setIsAuthenticated(true);
            } else {
              setIsAuthenticated(false);
              setUser(null);
            }
          } catch (err) {
            if (err?.response?.status === 401) {
              TokenManager.clear();
              window.dispatchEvent(new Event('unauthorized'));
              setIsAuthenticated(false);
              setUser(null);
            }
          }
        }, 20000);
      }, 20000);
    };

    if (isAuthenticated) {
      const email = TokenManager.getUserEmail();
      if (email) startPolling(email);
    }

    return () => {
      if (pollTimeout) clearTimeout(pollTimeout);
      if (pollInterval) clearInterval(pollInterval);
    };
  }, [isAuthenticated, setUser, setIsAuthenticated]);

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      // Ignore errors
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