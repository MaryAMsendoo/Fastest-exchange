// src/components/DeliveryLayout.js
import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useSwap } from '../context/SwapContext';
import bank from "../assets/svg/transfer.svg";
import mobile from "../assets/svg/money.svg";
import cash from "../assets/svg/cash.svg";
import crypto from "../assets/svg/btc.svg";

export default function DeliveryLayout() {
  const [showDeliveryMethods, setShowDeliveryMethods] = useState(true);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { setDeliveryMethod, conversion, availableMethods } = useSwap();

  // Method icons mapping
  const methodIcons = {
    'bank-transfer': bank,
    'mobile-money': mobile,
    'cash': cash,
    'bep20': crypto,
    'erc20': crypto, 
    'trc20': crypto
  };

  // Method display names
  const methodNames = {
    'bank-transfer': 'Bank Transfer',
    'mobile-money': 'Mobile Money',
    'cash': 'Cash',
    'bep20': 'USDT-BEP20',
    'erc20': 'USDT-ERC20',
    'trc20': 'USDT-TRC20'
  };

  // Get current delivery method display name
  const currentMethodName = methodNames[conversion.deliveryMethod] || 'Delivery Method';
  
  // Default heading and message
  let heading = currentMethodName;
  let message = `Beneficiary will receive via ${currentMethodName}`;

  // Update heading and message based on pathname
  const routeMap = {
    '/dashboard/swap/delivery-method/bank-transfer': 'Bank Transfer',
    '/dashboard/swap/delivery-method/mobile-money': 'Mobile Money', 
    '/dashboard/swap/delivery-method/cash': 'Cash',
    '/dashboard/swap/delivery-method/bep20': 'USDT-BEP20',
    '/dashboard/swap/delivery-method/erc20': 'USDT-ERC20',
    '/dashboard/swap/delivery-method/trc20': 'USDT-TRC20'
  };

  if (routeMap[pathname]) {
    heading = routeMap[pathname];
    message = `Beneficiary will receive via ${routeMap[pathname]}`;
  }

 const handleDeliveryMethodSelect = (method) => {
  // Only set the delivery method, don't let the context override it
  setDeliveryMethod(method);
  // Navigate to the appropriate route
  navigate(`/dashboard/swap/delivery-method/${method}`);
};

  useEffect(() => {
    const hideRoutes = [
      '/dashboard/swap/delivery-method/bank-transfer',
      '/dashboard/swap/delivery-method/mobile-money', 
      '/dashboard/swap/delivery-method/cash',
      '/dashboard/swap/delivery-method/bep20',
      '/dashboard/swap/delivery-method/erc20',
      '/dashboard/swap/delivery-method/trc20'
    ];

    if (hideRoutes.includes(pathname)) {
      setShowDeliveryMethods(false);
    } else {
      setShowDeliveryMethods(true);
    }
  }, [pathname]);

 // Auto-navigate to first available method if none selected but methods are available
useEffect(() => {
  if (availableMethods.deliveryMethods.length > 0 && 
      !conversion.deliveryMethod && 
      showDeliveryMethods) {
    const firstMethod = availableMethods.deliveryMethods[0];
    setDeliveryMethod(firstMethod);
    navigate(`/dashboard/swap/delivery-method/${firstMethod}`);
  }
}, [availableMethods.deliveryMethods, conversion.deliveryMethod, navigate, setDeliveryMethod, showDeliveryMethods]);

  return (
    <div className='md:pt-0 pt-5 px-[2.5%]'>
      {showDeliveryMethods && (
        <div className=''>
          <h2 className='text-[var(--primary-color)] md:text-5xl text-4xl font-bold pt-20 md:pt-10'>{heading}</h2>
          <p className='text-gray-400 text-[1rem] pt-2 pb-4'>{message}</p>

          {/* Delivery method selection - Only show available methods */}
          <div className='lg:w-[55%] md:[80%] grid md:grid-cols-3 grid-cols-2 gap-2 text-[.9rem] text-[var(--primary-color)] font-[600] mt-3'>
            {availableMethods.deliveryMethods.map(method => (
              <NavLink
                key={method}
                to={method}
                onClick={() => handleDeliveryMethodSelect(method)}
              >
                {({ isActive }) => (
                  <div className={`flex px-2 gap-1 py-3 rounded-lg cursor-pointer border-2 items-center justify-center transition-colors text-center whitespace-nowrap ${
                    isActive
                      ? 'text-cyan-400 bg-[var(--primary-color)] border-none'
                      : 'border-gray-200 hover:bg-gray-100'
                  }`}>
                    <img src={methodIcons[method]} alt={methodNames[method]} className='w-6 h-6 object-contain mr-4 select-none' />
                    <h5 className={`${isActive ? 'text-white' : 'text-gray-600'} truncate`}>
                      {methodNames[method]}
                    </h5>
                  </div>
                )}
              </NavLink>
            ))}
          </div>

          {/* Show message if no methods available */}
          {availableMethods.deliveryMethods.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No delivery methods available for {conversion.currencyTo}
            </div>
          )}
        </div>
      )}

      <Outlet />
    </div>
  );
}