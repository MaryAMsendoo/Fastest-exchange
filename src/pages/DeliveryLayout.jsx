// src/components/DeliveryLayout.js
import React, { useState, useEffect } from 'react';
import { Banknote, Landmark, LogOut } from 'lucide-react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useSwap } from '../context/SwapContext';
import transfer from "../assets/svg/transfer.svg";
import cash from "../assets/svg/cash.svg";
import money from "../assets/svg/money.svg";


export default function DeliveryLayout() {
  const [showDeliveryMethods, setShowDeliveryMethods] = useState(true);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { setDeliveryMethod, conversion } = useSwap();

  // ADD THESE FORMATTING FUNCTIONS
  const formatAmount = (value) => {
    if (!value || value <= 0) return '0.00';
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const formatRate = (rate) => {
    if (!rate || rate <= 0) return '0.00';
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 6,
    }).format(rate);
  };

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

  const handleDeliveryMethodSelect = (method) => {
    setDeliveryMethod(method);
  };

   // ✅ ADD THIS DEBUG
  useEffect(() => {
    console.log('DeliveryLayout - Conversion data:', conversion);
    console.log('DeliveryLayout - amountReceived:', conversion.amountReceived);
    console.log('DeliveryLayout - rate:', conversion.rate);
  }, [conversion]);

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
    <div className='md:pt-10 pt-20 px-[2.5%]'>
           {showDeliveryMethods && (
        <div className=''>
          <h2 className='text-[var(--primary-color)] text-5xl font-bold pt-14'>{heading}</h2>
          <p className='text-gray-400 text-[.9rem] pt-4'>{message}</p>

          {/* Delivery method selection */}
          <div className='md:w-[70%] grid md:grid-cols-3 grid-cols-1 gap-6 text-[.9rem] text-[var(--primary-color)] font-[600] mt-3'>
            <NavLink 
              to='bank-transfer'
              onClick={() => handleDeliveryMethodSelect('bank-transfer')}
            >
              {({ isActive }) => (
                <div className={`flex gap-2 p-3 rounded-sm cursor-pointer border-2 items-center justify-center transition-colors text-center ${isActive
                    ? 'text-cyan-400 bg-[var(--primary-color)] border-none'
                    : 'border-gray-200 hover:bg-gray-100'
                  }`}>
                  <img src={transfer} alt="" />
                  <h5 className={isActive ? 'text-white' : 'text-gray-600'}>
                    Bank Transfer
                  </h5>
                </div>
              )}
            </NavLink>

            <NavLink 
              to='mobile-money'
              onClick={() => handleDeliveryMethodSelect('mobile-money')}
            >
              {({ isActive }) => (
                <div className={`flex gap-2 p-3 rounded-sm cursor-pointer border-2 items-center justify-center transition-colors text-center ${isActive
                    ? 'text-cyan-400 bg-[var(--primary-color)] border-none'
                    : 'border-gray-200 hover:bg-gray-100'
                  }`}>
                  <img src={money} alt="" />
                  <h5 className={isActive ? 'text-white' : 'text-gray-600'}>
                    Mobile Money
                  </h5>
                </div>
              )}
            </NavLink>

            <NavLink 
              to='cash'
              onClick={() => handleDeliveryMethodSelect('cash')}
            >
              {({ isActive }) => (
                <div className={`flex gap-2 p-3 rounded-sm cursor-pointer border-2 items-center justify-center transition-colors text-center ${isActive
                    ? 'text-cyan-400 bg-[var(--primary-color)] border-none'
                    : 'border-gray-200 hover:bg-gray-100'
                  }`}>
                  <img src={cash} alt="" />
                  <h5 className={isActive ? 'text-white' : 'text-gray-600'}>
                    Cash
                  </h5>
                </div>
              )}
            </NavLink>
          </div>
        </div>
      )}

      <Outlet />
    </div>
  );
}