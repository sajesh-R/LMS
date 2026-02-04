import React from 'react';
import { FaPen } from 'react-icons/fa';
import './Input.scss';

const Input = ({ 
  value, 
  onChange, 
  placeholder, 
  hint, 
  icon = '⭐',
  className = '' 
}) => {
  return (
    <div className={`input-wrapper ${className}`}>
      <div className="input-container">
        <div className="input-icon">{icon}</div>
        <div className="input-content">
          <input
            type="text"
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            className="input-field"
          />
          {hint && <span className="input-hint">{hint}</span>}
        </div>
        <button className="input-edit-btn">
          <FaPen />
        </button>
      </div>
    </div>
  );
};

export default Input;