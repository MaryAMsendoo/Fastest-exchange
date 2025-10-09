// src/components/toast/ToastContext.jsx
import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
  useEffect,
} from 'react';
import { ToastContainer } from '../Components/atoms/ToastContainer';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef({}); // keep timers to clear them if removed/cleanup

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
    position = 'top-right', // 👈 default position
  } = {}) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    const toast = { id, type, title, subTitle, duration, position }; // 👈 include it
    setToasts((prev) => [...prev, toast]);

    // schedule auto-remove
    timers.current[id] = setTimeout(() => removeToast(id), duration);

    return id;
  },
  [removeToast]
);


  // cleanup timers on unmount
  useEffect(() => {
    return () => {
      Object.values(timers.current).forEach(clearTimeout);
      timers.current = {};
    };
  }, []);

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}
      {/* ToastContainer will render the UI for the toasts */}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}
