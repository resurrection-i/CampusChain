import React, { useState, useEffect } from 'react';
import './CustomPrompt.css';

const CustomPrompt = ({ 
  isOpen, 
  onClose, 
  onConfirm,
  title = '请输入', 
  message = '', 
  placeholder = '请输入内容...',
  defaultValue = '',
  type = 'text', // 'text', 'textarea', 'select'
  options = [], // for select type
  required = false,
  maxLength = null
}) => {
  const [inputValue, setInputValue] = useState(defaultValue);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setInputValue(defaultValue);
      setError('');
    }
  }, [isOpen, defaultValue]);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (required && !inputValue.trim()) {
      setError('此项为必填项');
      return;
    }

    if (maxLength && inputValue.length > maxLength) {
      setError(`内容长度不能超过${maxLength}个字符`);
      return;
    }

    onConfirm(inputValue);
    // 清空输入值，但不关闭弹窗（由父组件控制）
    setInputValue('');
    setError('');
  };

  const handleCancel = () => {
    setInputValue('');
    setError('');
    onClose();
  };

  if (!isOpen) return null;

  const renderInput = () => {
    switch (type) {
      case 'textarea':
        return (
          <textarea
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={placeholder}
            rows="4"
            maxLength={maxLength}
            className={`custom-input ${error ? 'error' : ''}`}
            autoFocus
          />
        );
      case 'select':
        return (
          <select
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            className={`custom-input ${error ? 'error' : ''}`}
            autoFocus
          >
            <option value="">{placeholder}</option>
            {options.map((option, index) => (
              <option key={index} value={option.value || option}>
                {option.label || option}
              </option>
            ))}
          </select>
        );
      default:
        return (
          <input
            type={type}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={placeholder}
            maxLength={maxLength}
            className={`custom-input ${error ? 'error' : ''}`}
            autoFocus
          />
        );
    }
  };

  return (
    <div className="custom-prompt-overlay" onClick={handleCancel}>
      <div className="custom-prompt-modal" onClick={(e) => e.stopPropagation()}>
        <div className="custom-prompt-header">
          <h3 className="prompt-title">{title}</h3>
          <button className="prompt-close" onClick={handleCancel}>
            <i className="fas fa-times"></i>
          </button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="custom-prompt-body">
            {message && (
              <p className="prompt-message">{message}</p>
            )}
            
            <div className="input-group">
              {renderInput()}
              {maxLength && (
                <div className="char-count">
                  {inputValue.length}/{maxLength}
                </div>
              )}
              {error && (
                <div className="error-message">
                  <i className="fas fa-exclamation-circle"></i>
                  {error}
                </div>
              )}
            </div>
          </div>
          
          <div className="custom-prompt-footer">
            <button 
              type="button"
              className="btn btn-outline"
              onClick={handleCancel}
            >
              取消
            </button>
            <button 
              type="submit"
              className="btn btn-primary"
            >
              确定
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CustomPrompt;
