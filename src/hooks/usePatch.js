// hooks/usePatch.js
import { useState, useRef } from 'react';
import api from '../services/api';

const usePatch = (url) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [response, setResponse] = useState(null);
  const isMounted = useRef(true);

  // Cleanup on unmount
  useState(() => {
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
      let errorMessage = 'Request failed';
      
      // Extract error message from 400 responses
      if (err.response?.status === 400 && err.response?.data) {
        const responseData = err.response.data;
        
        if (responseData.error) {
          errorMessage = responseData.error;
        } 
        else if (responseData.email) {
          errorMessage = Array.isArray(responseData.email) 
            ? responseData.email[0] 
            : responseData.email;
        } else if (responseData.detail) {
          errorMessage = responseData.detail;
        } else if (responseData.message) {
          errorMessage = responseData.message;
        } else if (typeof responseData === 'string') {
          errorMessage = responseData;
        } else if (responseData.non_field_errors) {
          errorMessage = Array.isArray(responseData.non_field_errors)
            ? responseData.non_field_errors[0]
            : responseData.non_field_errors;
        } else {
          if (typeof responseData === 'object' && responseData !== null) {
            const firstKey = Object.keys(responseData)[0];
            const firstValue = responseData[firstKey];
            errorMessage = Array.isArray(firstValue) 
              ? firstValue[0] 
              : String(firstValue);
          } else {
            errorMessage = JSON.stringify(responseData);
          }
        }
      } else if (err.response?.status === 404) {
        errorMessage = 'Endpoint not found. Please check the URL.';
      } else if (err.message) {
        errorMessage = err.message;
      }

      if (isMounted.current) {
        setError(errorMessage);
      }

      // Re-throw the error with the extracted message
      const enhancedError = new Error(errorMessage);
      enhancedError.response = err.response;
      throw enhancedError;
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