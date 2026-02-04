import React from 'react';
import './Avatar.scss';

const Avatar = ({ image, alt, size = 'medium', className = '' }) => {
  return (
    <div className={`avatar avatar--${size} ${className}`}>
      <img src={image} alt={alt} className="avatar__image" />
    </div>
  );
};

export default Avatar;