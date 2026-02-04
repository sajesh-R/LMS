import React from 'react';
import { FaStar } from 'react-icons/fa';
import './Logo.scss';

const Logo = ({ title }) => {
  return (
    <div className="logo fade-in-scale delay-2">
      <div className="logo__icon">
        <FaStar />
      </div>
      <h1 className="logo__title">{title}</h1>
    </div>
  );
};

export default Logo;