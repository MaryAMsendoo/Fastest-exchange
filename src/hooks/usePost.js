import { useState, useRef, useEffect, useCallback } from 'react';
import api from '../services/api';
import { toastError, toastSuccess } from '../services/toastService';

const DEFAULT_HEADERS = { 'Content-Type': 'application/json' };
const AXIOS_CONFIG_KEYS = new Set([
  'headers',
  'params',
  'timeout',
  'withCredentials',
  'responseType',
  'responseEncoding',
  'xsrfCookieName',
  'xsrfHeaderName',
  'onUploadProgress',
  'onDownloadProgress',
  'auth',
  'baseURL',
  'transformRequest',
  'transformResponse',
  'maxContentLength',
  'maxBodyLength',
  'validateStatus',
  'maxRedirects',
  'socketPath',
  'httpAgent',
  'httpsAgent',
  'proxy',
  'cancelToken',
  'signal',
]);

const normalizeOptions = (options) => {
  if (!options || typeof options !== 'object') {
    return { config: {} };
  }

  if (
    'config' in options ||
    'showSuccessToast' in options ||
    'successMessage' in options ||
    'showErrorToast' in options ||
    'errorMessage' in options ||
    'onSuccess' in options ||
    'onError' in options
  ) {
    const { config = {}, ...rest } = options;
    return { config, ...rest };
  }

  const keys = Object.keys(options);
  if (keys.length === 0) {
    return { config: {} };
  }

  if (keys.every((key) => AXIOS_CONFIG_KEYS.has(key))) {
    return { config: options };
  }

  return { config: options };
};

const usePost = (url, hookOptions = {}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [response, setResponse] = useState(null);
  const isMounted = useRef(true);
  const defaultsRef = useRef({
    showSuccessToast: hookOptions.showSuccessToast ?? false,
    successMessage: hookOptions.successMessage,
    showErrorToast: hookOptions.showErrorToast ?? true,
    errorMessage: hookOptions.errorMessage,
    onSuccess: hookOptions.onSuccess,
    onError: hookOptions.onError,
  });

  useEffect(() => {
    defaultsRef.current = {
      showSuccessToast: hookOptions.showSuccessToast ?? false,
      successMessage: hookOptions.successMessage,
      showErrorToast: hookOptions.showErrorToast ?? true,
      errorMessage: hookOptions.errorMessage,
      onSuccess: hookOptions.onSuccess,
      onError: hookOptions.onError,
    };
  }, [hookOptions]);

  useEffect(() => {
    return () => {
      isMounted.current = false;
    };
  }, []);

  const mutate = useCallback(
    async (data, options) => {
      const normalized = normalizeOptions(options);
      const config = normalized.config || {};

      const showSuccessToast = normalized.showSuccessToast ?? defaultsRef.current.showSuccessToast;
      const successMessage = normalized.successMessage ?? defaultsRef.current.successMessage;
      const showErrorToast = normalized.showErrorToast ?? defaultsRef.current.showErrorToast;
      const errorMessage = normalized.errorMessage ?? defaultsRef.current.errorMessage;
      const onSuccess = normalized.onSuccess ?? defaultsRef.current.onSuccess;
      const onError = normalized.onError ?? defaultsRef.current.onError;

      if (isMounted.current) {
        setLoading(true);
        setError(null);
      }

      try {
        const res = await api.post(url, data, {
          ...config,
          headers: {
            ...DEFAULT_HEADERS,
            ...config.headers,
          },
        });

        if (isMounted.current) {
          setResponse(res.data);
        }

        if (showSuccessToast) {
          const message = successMessage ?? res.data?.message;
          if (message) {
            toastSuccess(message);
          }
        }

        onSuccess?.(res.data);
        return res.data;
      } catch (err) {
        const message =
          errorMessage ||
          err.response?.data?.detail ||
          err.response?.data?.message ||
          err.response?.data?.error ||
          err.message ||
          'Request failed';

        if (isMounted.current) {
          setError(message);
        }

        if (showErrorToast) {
          toastError(message);
        }

        onError?.(err, message);
        throw err;
      } finally {
        if (isMounted.current) {
          setLoading(false);
        }
      }
    },
    [url]
  );

  const reset = useCallback(() => {
    if (!isMounted.current) {
      return;
    }

    setError(null);
    setResponse(null);
  }, []);

  return { mutate, loading, error, response, reset };
};

export default usePost;