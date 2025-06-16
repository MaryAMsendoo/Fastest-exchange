// src/components/organisms/ProfilePanel.jsx
import React from 'react';
import PropTypes from 'prop-types';
import Avatar from '../atoms/Avatar';
import Typography from '../atoms/Typography';
import Icon from '../atoms/Icon';
import Divider from '../atoms/Divider';
import { Link } from 'react-router-dom';

const ProfilePanel = ({ user, className }) => {
  return (
    <div className={`bg-white border-l p-4 ${className}`}>
      <div className="flex items-center mb-4">
        <Avatar
          alt={user.name}
          size="md"
          status={user.status}
          className="mr-2"
        />
        <div>
          <Typography variant="body1" className="font-medium">
            {user.name}
          </Typography>
        </div>
      </div>
      
      <Divider className="mb-4" />
      
      <Link to="/referrals" className="flex items-center text-blue-600 hover:text-blue-800">
        <Icon name="users" size={16} className="mr-2" />
        <Typography variant="body2">Referrals</Typography>
      </Link>
    </div>
  );
};

ProfilePanel.propTypes = {
  user: PropTypes.shape({
    name: PropTypes.string.isRequired,
    status: PropTypes.oneOf(['active', 'inactive']),
  }).isRequired,
  className: PropTypes.string,
};

ProfilePanel.defaultProps = {
  className: '',
};

export default ProfilePanel;