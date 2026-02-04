import React from 'react';
import Avatar from '../Avatar/Avatar';
import './AvatarGroup.scss';

const AvatarGroup = ({ avatars }) => {
  return (
    <div className="avatar-group fade-in-scale delay-1">
      {avatars.map((avatar, index) => (
        <Avatar
          key={avatar.id}
          image={avatar.image}
          alt={avatar.alt}
          size="large"
          className={`avatar-group__item delay-${index + 1}`}
        />
      ))}
    </div>
  );
};

export default AvatarGroup;