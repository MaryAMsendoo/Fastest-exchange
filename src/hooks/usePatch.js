import { useState, useRef, useEffect } from 'react';
import api from '../services/api';

const usePatch = (url) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [response, setResponse] = useState(null);
  const isMounted = useRef(true);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isMounted.current = false;
    };
  }, []);

  const mutate = async (data, config = {}) => {
    if (isMounted.current) {
      setLoading(true);
      setError(null);
    }

    try {
      const res = await api.patch(url, data, {
        ...config,
        headers: {
          'Content-Type': 'application/json', 
          ...config.headers,
        },
      });

      if (isMounted.current) {
        setResponse(res.data);
      }

      return res.data;
    } catch (err) {
      // Let the api interceptor handle toasts and most error cases
      // Only extract the error message for the hook's error state
      const errorMessage = err.response?.data?.detail || 
                          err.response?.data?.message || 
                          err.message || 
                          'Patch request failed';

      if (isMounted.current) {
        setError(errorMessage);
      }

      // Re-throw the original error so components can handle it if needed
      throw err;
    } finally {
      if (isMounted.current) {
        setLoading(false);
      }
    }
  };

  const reset = () => {
    if (isMounted.current) {
      setError(null);
      setResponse(null);
    }
  };

  return { mutate, loading, error, response, reset };
};

export default usePatch;