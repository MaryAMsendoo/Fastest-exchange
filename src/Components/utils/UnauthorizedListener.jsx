import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { TokenManager } from "../../services/api";

export default function UnauthorizedListener() {
  const navigate = useNavigate();

  useEffect(() => {
    const handler = () => {
      // Ensure local tokens and user state are cleared
      try {
        TokenManager.clear();
      } catch (e) {
        // ignore
      }

      // Navigate to login using react-router (keeps SPA behavior)
      navigate("/login");
    };

    window.addEventListener("unauthorized", handler);
    return () => window.removeEventListener("unauthorized", handler);
  }, [navigate]);

  return null;
}
