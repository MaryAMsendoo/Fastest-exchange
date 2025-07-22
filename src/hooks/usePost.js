import { useState } from 'react';
import api from '../services/api';

const usePost = (url) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [response, setResponse] = useState(null);

  const mutate = async (data, config = {}) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.post(url, data, config);
      setResponse(res.data);
      return res.data; // success path
    } catch (err) {
      if (err.response) {
        console.log('BACKEND ERROR DETAILS:', {
          status: err.response.status,
          data: err.response.data,
          headers: err.response.headers,
        });
      } else {
        console.error('UNKNOWN ERROR:', err);
      }

      const message = err.response?.data?.message || 'Request failed';
      setError(message);
      throw new Error(message); // component can catch this
    } finally {
      setLoading(false); // ✅ Always stop loading
    }
  };

  return { mutate, loading, error, response };
};

export default usePost;
