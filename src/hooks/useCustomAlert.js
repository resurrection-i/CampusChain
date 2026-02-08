import { useState } from 'react';

export const useCustomAlert = () => {
  const [alertState, setAlertState] = useState({
    isOpen: false,
    title: '',
    message: '',
    type: 'info',
    confirmText: '确定',
    cancelText: '取消',
    showCancel: false,
    onConfirm: null
  });

  const showAlert = ({
    title = '提示',
    message,
    type = 'info',
    confirmText = '确定',
    cancelText = '取消',
    showCancel = false,
    onConfirm = null
  }) => {
    setAlertState({
      isOpen: true,
      title,
      message,
      type,
      confirmText,
      cancelText,
      showCancel,
      onConfirm
    });
  };

  const hideAlert = () => {
    setAlertState(prev => ({
      ...prev,
      isOpen: false
    }));
  };

  // 便捷方法
  const showSuccess = (message, title = '成功') => {
    showAlert({ title, message, type: 'success' });
  };

  const showError = (message, title = '错误') => {
    showAlert({ title, message, type: 'error' });
  };

  const showWarning = (message, title = '警告') => {
    showAlert({ title, message, type: 'warning' });
  };

  const showInfo = (message, title = '提示') => {
    showAlert({ title, message, type: 'info' });
  };

  const showConfirm = (message, onConfirm, title = '确认') => {
    showAlert({
      title,
      message,
      type: 'warning',
      showCancel: true,
      confirmText: '确认',
      cancelText: '取消',
      onConfirm: () => {
        onConfirm();
        hideAlert();
      }
    });
  };

  return {
    alertState,
    showAlert,
    hideAlert,
    showSuccess,
    showError,
    showWarning,
    showInfo,
    showConfirm
  };
};
