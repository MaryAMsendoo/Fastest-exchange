// src/hooks/useGet.js
import { useEffect, useState, useCallback } from "react";
import api from "../services/api";

const useGet = (url, params = {}, dependencies = [], options = {}) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(!options.manual);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async (overrideParams = {}, overrideOptions = {}) => {
    setLoading(true);
    setError(null);
    try {
      // Merge default params with override params
      const finalParams = { ...params, ...overrideParams };
      const finalOptions = { ...options, ...overrideOptions };
      
      const res = await api.get(url, { 
        params: finalParams,
        ...finalOptions 
      });
      setData(res.data);
      return res; // Return the response for manual calls
    } catch (err) {
      const message = err.response?.data?.message ||
                      err.response?.data?.detail ||
                      err.response?.data?.error ||
                      'Failed to fetch data';
      setError(message);

      if (err.response?.status !== 401 && !options.suppressErrorToast) {
        console.error('API Error:', err.response?.data || err.message);
      }
      throw err; // Re-throw the error for manual calls
    } finally {
      setLoading(false);
    }
  }, [url, JSON.stringify(params), JSON.stringify(options)]);

  // Auto-fetch if not manual
  useEffect(() => {
    if (!options.manual) {
      fetchData();
    }
  }, [fetchData, ...(Array.isArray(dependencies) ? dependencies : [])]);

  return { data, loading, error, refetch: fetchData };
};

export default useGet;