import { useState } from 'react';
import api from '../services/api';
import { humanizeApiError } from '../services/errorParser';

const useDelete = (url) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [response, setResponse] = useState(null);

  const mutate = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.delete(url);
      setResponse(res.data);
      return res.data;
    } catch (err) {
      const human = humanizeApiError(err, 'Delete failed');
      const message = human.message;
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  return { mutate, loading, error, response };
};

export default useDelete;
