import React from 'react';
import './ErrorMessage.css';
import { BiErrorCircle } from 'react-icons/bi';

/**
 * Reusable premium error block for displaying API or form validation issues.
 */
const ErrorMessage = ({ message, onClose }) => {
  if (!message) return null;

  return (
    <div className="error-message-box animate-fade-in" role="alert">
      <div className="error-message-content">
        <BiErrorCircle className="error-icon" />
        <span className="error-text">{message}</span>
      </div>
      {onClose && (
        <button type="button" className="error-close-btn" onClick={onClose} aria-label="Dismiss error">
          &times;
        </button>
      )}
    </div>
  );
};

export default ErrorMessage;
