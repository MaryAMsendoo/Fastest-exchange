import { useState, useRef, useEffect, useCallback } from 'react';
import api from '../services/api';
import { toastError, toastSuccess } from '../services/toastService';
import { humanizeApiError } from '../services/errorParser';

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
    'preventDuplicate' in options ||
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
  const lastRequestRef = useRef(null);
  const defaultsRef = useRef({
    showSuccessToast: hookOptions.showSuccessToast ?? false,
    successMessage: hookOptions.successMessage,
    showErrorToast: hookOptions.showErrorToast ?? true,
    errorMessage: hookOptions.errorMessage,
    onSuccess: hookOptions.onSuccess,
    onError: hookOptions.onError,
  });

  useEffect(() => {
    // update defaultsRef when hookOptions changes
    defaultsRef.current = {
      showSuccessToast: hookOptions.showSuccessToast ?? false,
      successMessage: hookOptions.successMessage,
      showErrorToast: hookOptions.showErrorToast ?? true,
      errorMessage: hookOptions.errorMessage,
      onSuccess: hookOptions.onSuccess,
      onError: hookOptions.onError,
    };
  }, [hookOptions]);

  const mutate = useCallback(
    async (data, options) => {
      const normalized = normalizeOptions(options);
      const config = normalized.config || {};
      const preventDuplicate = normalized.preventDuplicate ?? false;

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

      if (preventDuplicate && lastRequestRef.current) {
        return lastRequestRef.current;
      }

      const performRequest = async () => {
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
          const human = humanizeApiError(err, 'Request failed');
          const message = errorMessage || human.message;

          if (isMounted.current) {
            setError(message);
          }

          if (showErrorToast) {
            toastError(message);
          }

          try {
            err.humanMessage = message;
            err.humanError = human.details || null;
            if (!err.message) err.message = message;
          } catch {
            /* ignore */
          }

          onError?.(err, message);
          throw err;
        }
      };

      const requestPromise = performRequest();
      lastRequestRef.current = requestPromise;

      try {
        return await requestPromise;
      } finally {
        if (isMounted.current) {
          setLoading(false);
        }
        lastRequestRef.current = null;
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