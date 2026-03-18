import React from 'react';
import './Input.css';

const Input = React.forwardRef(({ 
  label, 
  error, 
  id, 
  className = '', 
  icon: Icon,
  fullWidth = true,
  ...props 
}, ref) => {
  const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;
  const containerClass = `input-container ${fullWidth ? 'full-width' : ''} ${className}`;

  return (
    <div className={containerClass}>
      {label && <label htmlFor={inputId} className="input-label">{label}</label>}
      <div className="input-wrapper">
        {Icon && <Icon className="input-icon" size={20} />}
        <input 
          id={inputId}
          ref={ref}
          className={`input-field ${Icon ? 'with-icon' : ''} ${error ? 'input-error' : ''}`}
          {...props} 
        />
      </div>
      {error && <span className="input-error-msg">{error}</span>}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;
