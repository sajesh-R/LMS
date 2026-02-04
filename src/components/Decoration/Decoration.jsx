import React from 'react';
import './Decoration.scss';

const Decoration = ({ type, position, size, color, delay = 0 }) => {
  const style = {
    ...position,
    animationDelay: `${delay}s`,
  };

  return (
    <div 
      className={`decoration decoration--${type} decoration--${size} decoration--${color}`}
      style={style}
    >
      {type === 'star' && '⭐'}
      {type === 'cloud' && '☁️'}
      {type === 'sparkle' && '✨'}
    </div>
  );
};

export default Decoration;