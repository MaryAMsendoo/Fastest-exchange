// src/components/PaymentMethodLayout.js
import React, { useState, useEffect, useRef } from 'react';
import { Banknote, Landmark, PanelLeftOpen  } from 'lucide-react';
import { useSwap } from '../context/SwapContext';
import BankTransferPaymentMethod from '../pages/BankTransferPaymentMethod';
import MobileMoneyPaymentMethod from '../pages/MobileMoneyPaymentMethod';
import CashPaymentMethod from '../pages/CashPaymentMethod';
import bank from "../assets/svg/transfer.svg";
import mobile from "../assets/svg/money.svg";
import cash from "../assets/svg/cash.svg";

export default function PaymentMethodLayout() {
  const { conversion, setPaymentMethod } = useSwap();
  const hasInitialized = useRef(false);
  
  // Initialize with delivery method or default to bank-transfer
  const [activePaymentMethod, setActivePaymentMethod] = useState(() => {
    return conversion.paymentMethod || conversion.deliveryMethod || 'bank-transfer';
  });

  // Only set initial focus once when component mounts
  useEffect(() => {
    if (!hasInitialized.current) {
      // ALWAYS use deliveryMethod for initial focus (ignore old paymentMethod)
      const initialMethod = conversion.deliveryMethod || 'bank-transfer';
      setActivePaymentMethod(initialMethod);
      // Also update the context to match
      if (initialMethod !== conversion.paymentMethod) {
        setPaymentMethod(initialMethod);
      }
      hasInitialized.current = true;
    }
  }, [conversion.deliveryMethod, conversion.paymentMethod, setPaymentMethod]);

  const handlePaymentMethodSelect = (method) => {
    setActivePaymentMethod(method);
    setPaymentMethod(method);
  };

  // Determine heading and message based on delivery method
  let heading = "Payment Method";
  let message = "How would you like to send?";

  if (conversion.deliveryMethod === 'bank-transfer') {
    message = "What is your preferred payment method?";
  } else if (conversion.deliveryMethod === 'mobile-money') {
    message = "Choose your payment option";
  } else if (conversion.deliveryMethod === 'cash') {
    message = "Select how you want to pay";
  }

  // Payment method options configuration
  const paymentMethods = [
    {
      id: 'bank-transfer',
      label: 'Bank Transfer',
      icon: Landmark,
      description: 'Pay via bank transfer'
    },
    {
      id: 'mobile-money',
      label: 'Mobile Money',
      icon: Banknote,
      description: 'Pay with mobile money'
    },
    {
      id: 'cash',
      label: 'Cash Payment',
      icon: PanelLeftOpen ,
      description: 'Pay with cash'
    }
  ];

  // Render the appropriate payment component based on active method
  const renderPaymentComponent = () => {
    switch (activePaymentMethod) {
      case 'bank-transfer':
        return <BankTransferPaymentMethod key="bank-transfer" />;
      case 'mobile-money':
        return <MobileMoneyPaymentMethod key="mobile-money" />;
      case 'cash':
        return <CashPaymentMethod key="cash" />;
      default:
        return <BankTransferPaymentMethod key="default" />;
    }
  };

  return (
    <div className='md:pt-0 pt-5 px-[2.5%]'>
      <div className=''>
        <h2 className='text-[var(--primary-color)] md:text-5xl text-4xl font-bold pt-12 md:pt-8'>
          {heading}
        </h2>
        <p className='text-gray-400 text-[1rem] pt-2 pb-3'>{message}</p>

        {/* Payment method selection tabs */}
        <div className='lg:w-[55%] md:w-[80%] grid md:grid-cols-3 grid-cols-2 gap-2 text-[.9rem] font-[600] mt-3'>
          {paymentMethods.map((method) => {
            const Icon = method.icon;
            const isActive = activePaymentMethod === method.id;
            
            return (
              <button
                key={method.id}
                type="button"
                onClick={() => handlePaymentMethodSelect(method.id)}
                className={`flex px-2 gap-1 py-3 rounded-lg cursor-pointer border-2 items-center justify-center transition-all duration-200 text-center whitespace-nowrap ${
                  isActive
                    ? 'bg-[var(--primary-color)] border-[var(--primary-color)] shadow-md'
                    : 'border-gray-200 hover:bg-gray-50 hover:border-gray-300'
                }`}
                aria-pressed={isActive}
                title={method.description}
              >
                <Icon 
                  className={`w-5 h-5 transition-colors ${
                    isActive ? "text-[#2BD5FF]" : "text-[var(--primary-color)]"
                  }`} 
                />
                <span className={`truncate transition-colors ${
                  isActive ? 'text-white' : 'text-gray-600'
                }`}>
                  {method.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Render the selected payment method component */}
      <div className='mt-6'>
        {renderPaymentComponent()}
      </div>
    </div>
  );
}