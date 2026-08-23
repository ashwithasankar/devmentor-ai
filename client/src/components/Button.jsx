import React from 'react';
import './Button.css';
import Loading from './Loading';

/**
 * Reusable premium button component.
 */
const Button = ({
  children,
  onClick,
  type = 'button',
  variant = 'primary', // 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost'
  size = 'medium', // 'small' | 'medium' | 'large'
  disabled = false,
  isLoading = false,
  fullWidth = false,
  icon: Icon,
  iconPosition = 'left',
  ...props
}) => {
  const classNames = [
    'btn',
    `btn-${variant}`,
    `btn-${size}`,
    fullWidth ? 'btn-block' : '',
    disabled || isLoading ? 'btn-disabled' : ''
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type={type}
      className={classNames}
      onClick={disabled || isLoading ? undefined : onClick}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <Loading size="small" />
      ) : (
        <>
          {Icon && iconPosition === 'left' && <Icon className="btn-icon btn-icon-left" />}
          <span className="btn-content">{children}</span>
          {Icon && iconPosition === 'right' && <Icon className="btn-icon btn-icon-right" />}
        </>
      )}
    </button>
  );
};

export default Button;
