// src/components/PaymentMethodLayout.js
import React, { useState, useEffect, useRef } from 'react';
import { Banknote, Landmark, PanelLeftOpen } from 'lucide-react';
import { useSwap } from '../context/SwapContext';
import BankTransferPaymentMethod from '../pages/BankTransferPaymentMethod';
import MobileMoneyPaymentMethod from '../pages/MobileMoneyPaymentMethod';
import CashPaymentMethod from '../pages/CashPaymentMethod';
import bank from "../assets/svg/transfer.svg";
import mobile from "../assets/svg/money.svg";
import cash from "../assets/svg/cash.svg";

export default function PaymentMethodLayout() {
  const { conversion, setPaymentMethod, availableMethods } = useSwap();
  const [activePaymentMethod, setActivePaymentMethod] = useState('');
  const hasUserSelected = useRef(false);

  // Initialize active payment method only once on mount
  useEffect(() => {
    if (!hasUserSelected.current) {
      const initialMethod = conversion.paymentMethod || availableMethods.paymentMethods[0] || 'bank-transfer';
      setActivePaymentMethod(initialMethod);
      if (initialMethod !== conversion.paymentMethod) {
        setPaymentMethod(initialMethod);
      }
    }
  }, []); 

  // Update active method when available methods change, but only if user hasn't manually selected
  useEffect(() => {
    if (!hasUserSelected.current && availableMethods.paymentMethods.length > 0) {
      const firstAvailableMethod = availableMethods.paymentMethods[0];
      if (firstAvailableMethod && firstAvailableMethod !== activePaymentMethod) {
        setActivePaymentMethod(firstAvailableMethod);
        setPaymentMethod(firstAvailableMethod);
      }
    }
  }, [availableMethods.paymentMethods, activePaymentMethod, setPaymentMethod]);

  const handlePaymentMethodSelect = (method) => {
    // Only allow selection of available methods
    if (availableMethods.paymentMethods.includes(method)) {
      hasUserSelected.current = true; // Mark that user has made a selection
      setActivePaymentMethod(method);
      setPaymentMethod(method);
    }
  };

  // Determine heading and message based on available methods
  let heading = "Payment Method";
  let message = `Pay using ${availableMethods.paymentMethods[0] || 'your preferred method'}`;

  // If only one payment method is available, show specific message
  if (availableMethods.paymentMethods.length === 1) {
    const methodName = availableMethods.paymentMethods[0];
    const methodDisplayName = {
      'bank-transfer': 'Bank Transfer',
      'mobile-money': 'Mobile Money',
      'cash': 'Cash',
      'bep20': 'BEP20',
      'erc20': 'ERC20',
      'trc20': 'TRC20'
    }[methodName] || methodName;
    
    message = `Pay using ${methodDisplayName}`;
    heading = methodDisplayName;
  }

  // Payment method options configuration
  const paymentMethodConfig = {
    'bank-transfer': {
      label: 'Bank Transfer',
      icon: Landmark,
      description: 'Pay via bank transfer'
    },
    'mobile-money': {
      label: 'Mobile Money', 
      icon: Banknote,
      description: 'Pay with mobile money'
    },
    'cash': {
      label: 'Cash Payment',
      icon: PanelLeftOpen,
      description: 'Pay with cash'
    },
    'bep20': {
      label: 'BEP20',
      icon: Banknote, // You might want a crypto icon here
      description: 'Pay via BEP20 network'
    },
    'erc20': {
      label: 'ERC20',
      icon: Banknote, // You might want a crypto icon here  
      description: 'Pay via ERC20 network'
    },
    'trc20': {
      label: 'TRC20',
      icon: Banknote, // You might want a crypto icon here
      description: 'Pay via TRC20 network'
    }
  };

  // Don't render until activePaymentMethod is set
  if (!activePaymentMethod && availableMethods.paymentMethods.length > 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="text-gray-600 mt-4">Loading payment methods...</p>
        </div>
      </div>
    );
  }

  // Render the appropriate payment component based on active method
  const renderPaymentComponent = () => {
    switch (activePaymentMethod) {
      case 'bank-transfer':
        return <BankTransferPaymentMethod key="bank-transfer" />;
      case 'mobile-money':
        return <MobileMoneyPaymentMethod key="mobile-money" />;
      case 'cash':
        return <CashPaymentMethod key="cash" />;
      case 'bep20':
      case 'erc20':
      case 'trc20':
        // You'll need to create CryptoPaymentMethod components
        return <div key={activePaymentMethod}>Crypto payment component for {activePaymentMethod} - Need to create this</div>;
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

        {/* Payment method selection tabs - Only show available methods */}
        {availableMethods.paymentMethods.length > 1 && (
          <div className='lg:w-[55%] md:w-[80%] grid md:grid-cols-3 grid-cols-2 gap-2 text-[.9rem] font-[600] mt-3'>
            {availableMethods.paymentMethods.map((methodId) => {
              const method = paymentMethodConfig[methodId];
              if (!method) return null;
              
              const Icon = method.icon;
              const isActive = activePaymentMethod === methodId;
              
              return (
                <button
                  key={methodId}
                  type="button"
                  onClick={() => handlePaymentMethodSelect(methodId)}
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
        )}

        {/* Show message if only one method available */}
        {availableMethods.paymentMethods.length === 1 && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-3">
            <p className="text-blue-700 text-sm">
              Payment method automatically selected based on your currency: <strong>
                {paymentMethodConfig[availableMethods.paymentMethods[0]]?.label || availableMethods.paymentMethods[0]}
              </strong>
            </p>
          </div>
        )}

        {/* Show message if no methods available */}
        {availableMethods.paymentMethods.length === 0 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mt-3">
            <p className="text-yellow-700 text-sm">
              No payment methods available for {conversion.currencyFrom}. Please contact support.
            </p>
          </div>
        )}
      </div>

      {/* Render the selected payment method component */}
      <div className='mt-6'>
        {renderPaymentComponent()}
      </div>
    </div>
  );
}