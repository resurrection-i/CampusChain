import { useState } from 'react';

export const useToast = () => {
  const [toastState, setToastState] = useState({
    isOpen: false,
    message: '',
    type: 'success',
    duration: 3000
  });

  const showToast = ({ message, type = 'success', duration = 3000 }) => {
    setToastState({
      isOpen: true,
      message,
      type,
      duration
    });
  };

  const hideToast = () => {
    setToastState(prev => ({
      ...prev,
      isOpen: false
    }));
  };

  const showSuccessToast = (message, duration = 3000) => {
    showToast({ message, type: 'success', duration });
  };

  const showErrorToast = (message, duration = 3000) => {
    showToast({ message, type: 'error', duration });
  };

  const showWarningToast = (message, duration = 3000) => {
    showToast({ message, type: 'warning', duration });
  };

  const showInfoToast = (message, duration = 3000) => {
    showToast({ message, type: 'info', duration });
  };

  return {
    toastState,
    showToast,
    hideToast,
    showSuccessToast,
    showErrorToast,
    showWarningToast,
    showInfoToast
  };
};
