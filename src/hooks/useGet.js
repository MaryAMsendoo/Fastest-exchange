import { useEffect, useState } from 'react';
import api from '../services/api';

const useGet = (url, dependencies = []) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await api.get(url);
        if (isMounted) setData(res.data);
      } catch (err) {
        const message = err.response?.data?.message || 'Failed to fetch';
        if (isMounted) setError(message);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchData();
    return () => { isMounted = false; };
  }, dependencies);

  return { data, loading, error };
};

export default useGet;
