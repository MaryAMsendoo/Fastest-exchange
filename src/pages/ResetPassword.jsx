import React from 'react'
import DeliveryOptions from '../Components/molecules/DeliveryOptions'
import { useLocation } from 'react-router-dom'

const PaymentMethod = () => {
  const location = useLocation();
  
  // Extract the payment method from the current route
  const getActiveOptionFromRoute = () => {
    if (location.pathname.includes('bank-transfer')) return 'bank-transfer';
    if (location.pathname.includes('mobile-money')) return 'mobile-money';
    if (location.pathname.includes('cash')) return 'cash';
    return 'bank-transfer'; // default to bank transfer
  };

  return (
    <div className='md:pt-6 pt-10 px-[2.5%]'>
      <h2 className='text-[var(--primary-color)] text-[1.5rem] font-[700]'>Payment Method</h2>
      <p className='text-gray-600 text-[.9rem]'>What is your preferred method?</p>
      
      <DeliveryOptions 
        activeOptionId={getActiveOptionFromRoute()}
        title="Select Payment Method"
      />
      
      <div>
        <h5 className='text-[var(--primary-color)] font-[500]'>Account details</h5>
      </div>
    </div>
  )
}

export default PaymentMethod