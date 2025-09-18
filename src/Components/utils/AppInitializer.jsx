// Updated AppInitializer.js
import { useEffect, useState } from 'react';
import { useUser } from '../auth/UserContext';
import { TokenManager } from "../../services/api";
import Loading from '../atoms/Loading';

const AppInitializer = ({ children }) => {
  const [initialized, setInitialized] = useState(false);
  const { fetchUser } = useUser();

  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Check if we have a token in memory
        const token = TokenManager.getAccessToken();
        if (token) {
          // Try to get email from token payload
          try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            
            // Check if token is expired
            const isExpired = payload.exp * 1000 < Date.now();
            if (isExpired) {
              console.log("Token expired, clearing token");
              TokenManager.removeToken(); // Now this method exists!
              setInitialized(true);
              return;
            }
            
            const email = payload.email;
            if (email) {
              try {
                await fetchUser(email);
              } catch (fetchError) {
                console.error("Failed to fetch user data:", fetchError);
                // Don't clear token here - let the user try to use the app
                // The API interceptor will handle token issues
              }
            }
          } catch (parseError) {
            console.error("Failed to parse token:", parseError);
            // If token is malformed, remove it
            TokenManager.removeToken();
          }
        }
      } catch (error) {
        console.error("App initialization failed:", error);
      } finally {
        setInitialized(true);
      }
    };

    initializeApp();
  }, [fetchUser]);

  if (!initialized) {
    return <Loading /> 
  }

  return children;
};

export default AppInitializer;