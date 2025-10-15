// Updated AppInitializer.js
import { useEffect, useState } from 'react';
import { useUser } from '../auth/UserContext';
import { TokenManager } from "../../services/api";
import Loading from '../atoms/Loading';

const decodeBase64 = (value) => {
  if (typeof globalThis !== "undefined" && typeof globalThis.atob === "function") {
    return globalThis.atob(value);
  }

  if (typeof Buffer !== "undefined") {
    return Buffer.from(value, "base64").toString("binary");
  }

  throw new Error("No base64 decoder available");
};

const decodeJwtPayload = (token) => {
  const segments = token.split('.');
  if (segments.length < 2) {
    throw new Error("Invalid token format");
  }

  const base64 = segments[1].replace(/-/g, '+').replace(/_/g, '/');
  const padding = (4 - (base64.length % 4 || 4)) % 4;
  const padded = base64 + '='.repeat(padding);

  const decoded = decodeBase64(padded);
  return JSON.parse(decoded);
};

const AppInitializer = ({ children }) => {
  const [initialized, setInitialized] = useState(false);
  const { fetchUser } = useUser();

  useEffect(() => {
    let isMounted = true;

    const initializeApp = async () => {
      try {
        const token = TokenManager.getAccessToken();

        if (token) {
          TokenManager.setAccessToken(token);

          let payload;
          try {
            payload = decodeJwtPayload(token);
          } catch (parseError) {
            console.error("Failed to parse token:", parseError);
            TokenManager.removeToken();
            return;
          }

          const isExpired = payload?.exp ? payload.exp * 1000 < Date.now() : false;
          console.log("Token payload:", payload);
          console.log("Is token expired?", isExpired);

          if (isExpired) {
            console.log("Token expired, clearing token");
            TokenManager.removeToken();
            return;
          }

          const tokenEmail = payload?.email || payload?.user_email || payload?.userEmail;
          const storedEmail = TokenManager.getUserEmail();
          const derivedEmail = tokenEmail || (typeof payload?.sub === "string" && payload.sub.includes("@") ? payload.sub : null);
          const email = derivedEmail || storedEmail;

          if (!email) {
            console.warn("No email available to restore the session, clearing stored token.");
            TokenManager.removeToken();
            return;
          }

          TokenManager.setUserEmail(email);

          try {
            await fetchUser(email);
          } catch (fetchError) {
            console.error("Failed to restore user session:", fetchError);
            TokenManager.removeToken();
          }
        }
      } catch (error) {
        console.error("App initialization failed:", error);
        TokenManager.removeToken();
      } finally {
        if (isMounted) {
          setInitialized(true);
        }
      }
    };

    initializeApp();

    return () => {
      isMounted = false;
    };
  }, [fetchUser]);

  if (!initialized) {
    return <Loading /> 
  }

  return children;
};

export default AppInitializer;