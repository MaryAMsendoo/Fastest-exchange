import React from 'react';
import PropTypes from 'prop-types';
import Icon from '../atoms/Icon';

const UserPanel = ({ user, isOpen }) => {
  if (!isOpen) return null;

  return (
    <div className="bg-white border-l border-gray-200 w-64 p-6">
      <div className="flex items-center mb-8">
        <div className="relative">
          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-800 font-medium">
            {user.name.charAt(0)}
          </div>
          {user.isOnline && (
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
          )}
        </div>
        <div className="ml-3">
          <div className="font-medium text-gray-800">{user.name}</div>
          <div className="text-xs text-gray-500">{user.email}</div>
        </div>
      </div>
      
      <div className="space-y-4">
        <a href="#" className="flex items-center text-gray-700 hover:text-blue-600">
          <Icon name="referrals" size="sm" color="gray" />
          <span className="ml-3">Referrals</span>
        </a>
        
        {/* Additional user menu items could be added here */}
      </div>
    </div>
  );
};

UserPanel.propTypes = {
  user: PropTypes.shape({
    name: PropTypes.string.isRequired,
    email: PropTypes.string.isRequired,
    isOnline: PropTypes.bool,
  }).isRequired,
  isOpen: PropTypes.bool,
};

UserPanel.defaultProps = {
  isOpen: true,
};

export default UserPanel;