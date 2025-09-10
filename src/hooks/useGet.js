// src/hooks/useGet.js
import { useEffect, useState, useCallback } from 'react';
import api from '../services/api';

const useGet = (url, dependencies = [], options = {}) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(url, options);
      setData(res.data);
    } catch (err) {
      const message = err.response?.data?.message || 
                     err.response?.data?.detail || 
                     'Failed to fetch data';
      setError(message);
      
      // Only show toast for non-401 errors (your interceptor handles 401)
      if (err.response?.status !== 401 && !options.suppressErrorToast) {
        console.error('API Error:', err.response?.data || err.message);
      }
    } finally {
      setLoading(false);
    }
  }, [url, JSON.stringify(options)]); // Stringify options for dependency comparison

  useEffect(() => {
    fetchData();
  }, [fetchData, ...dependencies]);

  return { data, loading, error, refetch: fetchData };
};

export default useGet;