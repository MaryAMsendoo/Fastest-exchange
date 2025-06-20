
import { useState } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';

const useEmailCheck = () => {
  const [loading, setLoading] = useState(false);
  const [emailExists, setEmailExists] = useState(null);
  const [error, setError] = useState(null); 

  const checkEmail = async (email) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/auth/email-check?email=${email}`);
      // Assuming the API returns something like { success: true }
      if (res.data.success) {
        toast.success('Verification link sent to your email.');
        setEmailExists(true);
      } else {
        toast.warning('Email not recognized.');
        setEmailExists(false);
      }
    } catch (err) {
      console.error(err);
      toast.error('Something went wrong while checking email.');
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  return {
    checkEmail,
    loading,
    error,
    emailExists,
  };
};

export default useEmailCheck;
