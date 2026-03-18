import React from 'react';
import './Button.css';

const Button = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  className = '', 
  icon: Icon,
  disabled,
  ...props 
}) => {
  const classes = `btn btn-${variant} btn-${size} ${className} ${disabled ? 'btn-disabled' : ''}`;
  
  return (
    <button className={classes} disabled={disabled} {...props}>
      {Icon && <Icon size={size === 'sm' ? 16 : size === 'lg' ? 24 : 20} className="btn-icon" />}
      {children && <span>{children}</span>}
    </button>
  );
};

export default Button;
