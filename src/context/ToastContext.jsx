import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
  useEffect,
} from 'react';
import { ToastContainer } from '../Components/atoms/ToastContainer';
import { triggerToastHaptic } from '../utils/haptics';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef({});

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    if (timers.current[id]) {
      clearTimeout(timers.current[id]);
      delete timers.current[id];
    }
  }, []);

  const addToast = useCallback(
    ({
      type = 'info',
      title = '',
      subTitle = '',
      duration = 3000,
      position = 'top-right',
    } = {}) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
      const toast = { id, type, title, subTitle, duration, position };
      setToasts((prev) => [...prev, toast]);
  triggerToastHaptic();

      // Auto remove after duration
      timers.current[id] = setTimeout(() => removeToast(id), duration);

      return id;
    },
    [removeToast]
  );

  // Global event listener (so showToast() can be used outside React)
  useEffect(() => {
    const handleGlobalToast = (e) => {
      const { type, title, subTitle, position, duration } = e.detail;
      addToast({ type, title, subTitle, position, duration });
    };

    window.addEventListener('show-toast', handleGlobalToast);
    return () => window.removeEventListener('show-toast', handleGlobalToast);
  }, [addToast]);

  // Cleanup timers
  useEffect(() => {
    return () => {
      Object.values(timers.current).forEach(clearTimeout);
      timers.current = {};
    };
  }, []);

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </ToastContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}
