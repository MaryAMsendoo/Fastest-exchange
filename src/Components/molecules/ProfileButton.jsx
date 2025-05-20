import React from 'react';
import PropTypes from 'prop-types';
import Avatar from '../atoms/Avatar';
import Badge from '../atoms/Badge';

const ProfileButton = ({ name, status, onClick, className }) => {
  return (
    <button
      onClick={onClick}
      className={`flex items-center ${className}`}
    >
      <Avatar
        alt={name}
        size="sm"
        status={status === 'active' ? 'active' : null}
        className="mr-2"
      />
      <div className="text-sm font-medium text-left">
        <div className="truncate max-w-[120px]">{name}</div>
      </div>
    </button>
  );
};

ProfileButton.propTypes = {
  name: PropTypes.string.isRequired,
  status: PropTypes.oneOf(['active', 'inactive']),
  onClick: PropTypes.func,
  className: PropTypes.string,
};

ProfileButton.defaultProps = {
  status: 'inactive',
  onClick: () => {},
  className: '',
};

export default ProfileButton;
