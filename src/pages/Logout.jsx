import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../Components/auth/UserContext';
import Loading from "../Components/atoms/Loading";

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
      <Loading />
    </div>
  );
};

export default Logout;