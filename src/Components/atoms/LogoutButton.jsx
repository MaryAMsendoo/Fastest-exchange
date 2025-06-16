// Components/LogoutButton.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useUser } from '../auth/UserContext';

const LogoutButton = ({ className = '', showIcon = false, children = 'Logout' }) => {
  const [isLoading, setIsLoading] = useState(false);
  const { logout } = useUser();
  const navigate = useNavigate();

  const handleLogout = async () => {
    setIsLoading(true);
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch (error) {
      console.error('Logout failed:', error);
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handleLogout}
      disabled={isLoading}
      className={className}
    >
      {showIcon && <LogOut className="w-4 h-4 mr-2" />}
      {isLoading ? 'Logging out...' : children}
    </button>
  );
};

export default LogoutButton;