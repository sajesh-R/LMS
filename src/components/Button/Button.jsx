import React from 'react';
import { FaPencilAlt } from 'react-icons/fa';
import './Button.scss';

const Button = ({ 
  children, 
  onClick, 
  variant = 'primary', 
  size = 'large',
  icon,
  className = '' 
}) => {
  return (
    <button 
      className={`btn btn--${variant} btn--${size} ${className}`}
      onClick={onClick}
    >
      <span className="btn__text">{children}</span>
      {icon && <span className="btn__icon">{icon}</span>}
    </button>
  );
};

export default Button;