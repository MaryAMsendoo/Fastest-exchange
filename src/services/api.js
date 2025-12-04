import axios from "axios";
import { refreshToken } from "./endPoints";
import { triggerTaskCompleteHaptic } from "../utils/haptics";

/*
|--------------------------------------------------------------------------
| Axios Instance
|--------------------------------------------------------------------------
*/
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 1000000,
  withCredentials: true,
});

/*
|--------------------------------------------------------------------------
| Token Manager
|--------------------------------------------------------------------------
*/
export const TokenManager = (() => {
  const ACCESS = "api-accessToken";
  const EMAIL = "api-user-email";

  const get = (key) => localStorage.getItem(key);
  const set = (key, value) => localStorage.setItem(key, value);
  const remove = (key) => localStorage.removeItem(key);

  return {
    getAccessToken: () => get(ACCESS),
    setAccessToken: (t) => t && set(ACCESS, t),
    removeToken: () => remove(ACCESS),

    getUserEmail: () => get(EMAIL),
    setUserEmail: (email) => email && set(EMAIL, email),
    removeUserEmail: () => remove(EMAIL),

    clear() {
      remove(ACCESS);
      remove(EMAIL);
    },
  };
})();

/*
|--------------------------------------------------------------------------
| JWT Expiration Helper
|--------------------------------------------------------------------------
*/
const isTokenExpired = (token) => {
  if (!token) return true;
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    return Date.now() >= payload.exp * 1000;
  } catch {
    return true;
  }
};

/*
|--------------------------------------------------------------------------
| Refresh Queue
|--------------------------------------------------------------------------
*/
let isRefreshing = false;
let subscribers = [];

const subscribeTokenRefresh = (cb) => subscribers.push(cb);
const onRefreshed = (token) => {
  subscribers.forEach((cb) => cb(token));
  subscribers = [];
};

/*
|--------------------------------------------------------------------------
| Helper: Create App-Friendly Error Object
|--------------------------------------------------------------------------
*/
function createAppError(error) {
  const status = error?.response?.status ?? null;
  const data = error?.response?.data ?? {};
  const message =
    data.error || data.message || error.message || "Unexpected error";

  // Map statuses → UI-friendly types
  const typeMap = {
    400: "VALIDATION_ERROR",
    401: "AUTH_ERROR",
    403: "FORBIDDEN",
    404: "NOT_FOUND",
    429: "RATE_LIMIT",
    500: "SERVER_ERROR",
  };

  return {
    status,
    type: typeMap[status] || "UNKNOWN_ERROR",
    message,
    details: data,
    raw: error, // full axios error
  };
}

/*
|--------------------------------------------------------------------------
| Request Interceptor
|--------------------------------------------------------------------------
*/
api.interceptors.request.use(
  (config) => {
    const token = TokenManager.getAccessToken();

    if (token && !isTokenExpired(token)) {
      config.headers.Authorization = `Bearer ${token}`;
    } else if (token && isTokenExpired(token)) {
      TokenManager.clear();
      // Redirect to login when token is expired
      window.dispatchEvent(new Event("unauthorized"));
    }

    return config;
  },
  (error) => Promise.reject(createAppError(error))
);

/*
|--------------------------------------------------------------------------
| Response Interceptor
|--------------------------------------------------------------------------
*/
api.interceptors.response.use(
  (response) => {
    const method = response.config.method?.toLowerCase();
    if (["post", "put", "patch", "delete"].includes(method)) {
      triggerTaskCompleteHaptic();
    }

    return response;
  },

  async (error) => {
    const original = error.config;

    // No response—network error
    if (!error.response) {
      return Promise.reject(
        createAppError({
          ...error,
          response: {
            status: null,
            data: { message: "Network unreachable" },
          },
        })
      );
    }

    /*
    |--------------------------------------------------------------------------
    | Handle 401 → Token Refresh
    |--------------------------------------------------------------------------
    */
    if (error.response.status === 401 && !original._retry) {
      original._retry = true;

      if (isRefreshing) {
        return new Promise((resolve) => {
          subscribeTokenRefresh((token) => {
            original.headers.Authorization = `Bearer ${token}`;
            resolve(api(original));
          });
        });
      }

      isRefreshing = true;

      try {
        const res = await refreshToken();
        const newToken = res.data.access;

        TokenManager.setAccessToken(newToken);
        api.defaults.headers.common.Authorization = `Bearer ${newToken}`;
        onRefreshed(newToken);

        return api(original);
      } catch (err) {
        TokenManager.clear();
        window.dispatchEvent(new Event("unauthorized"));

        return Promise.reject(createAppError(err));
      } finally {
        isRefreshing = false;
      }
    }

    /*
    |--------------------------------------------------------------------------
    | All Other Errors → pass structured error to UI
    |--------------------------------------------------------------------------
    */
    return Promise.reject(createAppError(error));
  }
);

/*
|--------------------------------------------------------------------------
| JSON Header Helper
|--------------------------------------------------------------------------
*/
const withJsonHeader = (config = {}, data) => {
  if (data instanceof FormData) return config;

  return {
    ...config,
    headers: {
      ...config.headers,
      "Content-Type": "application/json",
    },
  };
};

/*
|--------------------------------------------------------------------------
| Exported HTTP Methods
|--------------------------------------------------------------------------
*/
export const post = (url, data, config) =>
  api.post(url, data, withJsonHeader(config, data));

export const put = (url, data, config) =>
  api.put(url, data, withJsonHeader(config, data));

export const patch = (url, data, config) =>
  api.patch(url, data, withJsonHeader(config, data));

export default api;