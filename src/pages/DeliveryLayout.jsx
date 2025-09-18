import React, { useState, useEffect } from 'react';
import { Banknote, Landmark, LogOut } from 'lucide-react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';

export default function DeliveryLayout() {
  const [showDeliveryMethods, setShowDeliveryMethods] = useState(true);
  const { pathname } = useLocation();

  // Default heading and message
  let heading = "Delivery Method";
  let message = "Beneficiary will receive via";

  // Update heading and message based on pathname
  switch (pathname) {
    case '/dashboard/swap/delivery-method/bank-transfer':
      heading = "Bank Transfer";
      message = "Beneficiary will receive via Bank Transfer";
      break;
    case '/dashboard/swap/delivery-method/mobile-money':
      heading = "Mobile Money";
      message = "Beneficiary will receive via Mobile Money";
      break;
    case '/dashboard/swap/delivery-method/cash':
      heading = "Cash";
      message = "Beneficiary will receive via Cash";
      break;
    case '/dashboard/swap/delivery-method/bank-transfer/payment-method':
      heading = "Payment Method";
      message = "What is your preferred payment method?";
      break;
    case '/dashboard/swap/delivery-method/mobile-money/payment-method':
      heading = "Payment Method";
      message = "How would you like to send?";
      break;
    case '/dashboard/swap/delivery-method/cash/payment-method':
      heading = "Payment Method";
      message = "How would you like to send?";
      break;
    default:
      break;
  }

  // Update delivery method visibility based on current pathname
  useEffect(() => {
    const hideRoutes = [
      '/dashboard/swap/delivery-method/bank-transfer',
      '/dashboard/swap/delivery-method/mobile-money',
      '/dashboard/swap/delivery-method/cash',
      '/dashboard/swap/delivery-method/bank-transfer/payment-method',
      '/dashboard/swap/delivery-method/mobile-money/payment-method',
      '/dashboard/swap/delivery-method/cash/payment-method',
    ];

    if (hideRoutes.includes(pathname)) {
      setShowDeliveryMethods(false);
    } else {
      setShowDeliveryMethods(true);
    }
  }, [pathname]);

  return (
    <div className='md:pt-5 pt-10 px-[2.5%]'>
      {showDeliveryMethods && (
        <div>
          <h2 className='text-[var(--primary-color)] text-[1.5rem] font-[700]'>{heading}</h2>
          <p className='text-gray-600 text-[.9rem]'>{message}</p>

          {/* Delivery method selection */}
          <div className='md:w-[70%] grid md:grid-cols-3 grid-cols-1 gap-6 text-[.9rem] text-[var(--primary-color)] font-[600] mt-3'>
            <NavLink to='bank-transfer'>
              {({ isActive }) => (
                <div className={`flex gap-2 p-2 rounded cursor-pointer border-2 transition-colors ${isActive
                    ? 'text-cyan-400 bg-[var(--primary-color)] border-none'
                    : 'border-gray-200 hover:bg-gray-100'
                  }`}>
                  <Landmark />
                  <h5 className={isActive ? 'text-white' : 'text-gray-600'}>
                    Bank Transfer
                  </h5>
                </div>
              )}
            </NavLink>

            <NavLink to='mobile-money'>
              {({ isActive }) => (
                <div className={`flex gap-2 p-2 rounded cursor-pointer border-2 transition-colors ${isActive
                    ? 'text-cyan-400 bg-[var(--primary-color)] border-none'
                    : 'border-gray-200 hover:bg-gray-100'
                  }`}>
                  <LogOut />
                  <h5 className={isActive ? 'text-white' : 'text-gray-600'}>
                    Mobile Money
                  </h5>
                </div>
              )}
            </NavLink>

            <NavLink to='cash'>
              {({ isActive }) => (
                <div className={`flex gap-2 p-2 rounded cursor-pointer border-2 transition-colors ${isActive
                    ? 'text-cyan-400 bg-[var(--primary-color)] border-none'
                    : 'border-gray-200 hover:bg-gray-100'
                  }`}>
                  <Banknote />
                  <h5 className={isActive ? 'text-white' : 'text-gray-600'}>
                    Cash
                  </h5>
                </div>
              )}
            </NavLink>
          </div>
        </div>
      )}

      {/* Render nested routes */}
      <Outlet />
    </div>
  );
}