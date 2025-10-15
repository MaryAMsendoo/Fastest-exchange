// src/services/toastService.js

// Dispatches an event caught by the ToastProvider
function showToast({
  type = 'info',
  title = '',
  subTitle = '',
  position = 'top-right',
  duration = 3000,
}) {
  const event = new CustomEvent('show-toast', {
    detail: { type, title, subTitle, position, duration },
  });
  window.dispatchEvent(event);
}

// Helper functions — simple, consistent API
export const toastSuccess = (message, title = 'Success') =>
  showToast({ type: 'success', title, subTitle: message });

export const toastError = (message, title = 'Error') =>
  showToast({ type: 'error', title, subTitle: message, position: 'bottom-right' });

export const toastInfo = (message, title = 'Info') =>
  showToast({ type: 'info', title, subTitle: message, position: 'top-center' });

export const toastWarning = (message, title = 'Warning') =>
  showToast({ type: 'warning', title, subTitle: message, position: 'top-left' });

// Export if you want to manually call with custom options
export { showToast };
