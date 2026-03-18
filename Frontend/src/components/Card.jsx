import React from 'react';
import './Card.css';

const Card = ({ children, className = '', title, subtitle, icon: Icon, ...props }) => {
  return (
    <div className={`card glass-panel ${className}`} {...props}>
      {(title || Icon) && (
        <div className="card-header">
          {Icon && <div className="card-icon-wrapper"><Icon className="card-icon" size={24} /></div>}
          <div className="card-heading">
            {title && <h3 className="card-title">{title}</h3>}
            {subtitle && <p className="card-subtitle">{subtitle}</p>}
          </div>
        </div>
      )}
      <div className="card-content">
        {children}
      </div>
    </div>
  );
};

export default Card;
