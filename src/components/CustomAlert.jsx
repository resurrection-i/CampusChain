import React from 'react';
import './CustomAlert.css';

const CustomAlert = ({ 
  isOpen, 
  onClose, 
  title = '提示', 
  message, 
  type = 'info', // 'success', 'error', 'warning', 'info'
  confirmText = '确定',
  cancelText = '取消',
  onConfirm,
  showCancel = false
}) => {
  if (!isOpen) return null;

  const getIcon = () => {
    switch (type) {
      case 'success':
        return 'fas fa-check-circle';
      case 'error':
        return 'fas fa-exclamation-circle';
      case 'warning':
        return 'fas fa-exclamation-triangle';
      default:
        return 'fas fa-info-circle';
    }
  };

  const handleConfirm = () => {
    if (onConfirm) {
      onConfirm();
    } else {
      onClose();
    }
  };

  return (
    <div className="custom-alert-overlay" onClick={onClose}>
      <div className="custom-alert-modal" onClick={(e) => e.stopPropagation()}>
        <div className={`custom-alert-header ${type}`}>
          <div className="alert-icon">
            <i className={getIcon()}></i>
          </div>
          <h3 className="alert-title">{title}</h3>
        </div>
        
        <div className="custom-alert-body">
          <p className="alert-message">{message}</p>
        </div>
        
        <div className="custom-alert-footer">
          {showCancel && (
            <button 
              className="btn btn-outline btn-cancel"
              onClick={onClose}
            >
              {cancelText}
            </button>
          )}
          <button 
            className="btn btn-primary btn-confirm"
            onClick={handleConfirm}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CustomAlert;
