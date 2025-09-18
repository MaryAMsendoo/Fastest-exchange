// Create a new component AppInitializer.js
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
            const email = payload.email;
            if (email) {
              await fetchUser(email);
            }
          } catch (error) {
            console.error("Failed to parse token:", error);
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