import React from 'react';
import TransferDetailsCard from '../Components/organisms/TransferDetailsCard';
import { Outlet, useNavigate } from 'react-router-dom';

export default function Swap() {
  const navigate = useNavigate();

  const handleContinue = () => {
    navigate('delivery-method');
  };

  return (
    <div className='md:pt-6 pt-10 px-[2.5%]'>
      <h2 className='text-[var(--primary-color)] text-[1.5rem] font-[700]'>Swap</h2>
      <div>
        <TransferDetailsCard onContinue={handleContinue} />
      </div>
      <Outlet />
    </div>
  );
}
