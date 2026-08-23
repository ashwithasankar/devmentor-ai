import React from 'react';
import './Input.css';

/**
 * Reusable premium input component.
 */
const Input = ({
  label,
  id,
  type = 'text',
  placeholder,
  value,
  onChange,
  error,
  required = false,
  icon: Icon,
  disabled = false,
  ...props
}) => {
  return (
    <div className={`input-wrapper ${error ? 'input-has-error' : ''} ${disabled ? 'input-disabled' : ''}`}>
      {label && (
        <label htmlFor={id} className="input-label">
          {label} {required && <span className="input-required-star">*</span>}
        </label>
      )}
      <div className="input-container">
        {Icon && (
          <div className="input-icon-container">
            <Icon className="input-icon" />
          </div>
        )}
        <input
          id={id}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          disabled={disabled}
          required={required}
          className={`input-field ${Icon ? 'input-field-with-icon' : ''}`}
          {...props}
        />
      </div>
      {error && <span className="input-error-text">{error}</span>}
    </div>
  );
};

export default Input;
