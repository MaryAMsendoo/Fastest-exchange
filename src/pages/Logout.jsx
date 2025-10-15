import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../Components/auth/UserContext';

const Logout = () => {
  const navigate = useNavigate();
  const { logout } = useUser();

  useEffect(() => {
    const handleLogout = async () => {
      await logout();
      navigate('/login', { replace: true });
    };

    handleLogout();
  }, [logout, navigate]);

  return (
    <div className="flex items-center justify-center h-screen">
      <p className="text-lg text-gray-600">Signing you out...</p>
    </div>
  );
};

export default Logout;