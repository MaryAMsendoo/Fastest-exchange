import { useState } from 'react';
import api from '../services/api';

const usePost = (url) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [response, setResponse] = useState(null);

  const mutate = async (data) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.post(url, data);
      setResponse(res.data);
      return res.data;
    } catch (err) {
      const message = err.response?.data?.message || 'Request failed';
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  return { mutate, loading, error, response };
};

export default usePost;
