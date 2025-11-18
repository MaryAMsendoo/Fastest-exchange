// src/components/BankTransfer.js
import React, { useState, useEffect } from 'react';
import FormRow from '../Components/molecules/FormRow';
import Button from '../Components/atoms/Button';
import disabledArrow from "../assets/disabledarrow.png";
import ArrowUp from '../Components/atoms/ArrowUp';
import { useNavigate } from 'react-router-dom';
import { useSwap } from '../context/SwapContext';

export default function CryptoBankTransfer() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { setDeliveryMethod, updateConversion } = useSwap();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    bank: '',
    accountNumber: '',
    accountName: ''
  });

  useEffect(() => {
    // Set delivery method when component mounts
    setDeliveryMethod('bank-transfer');
  }, [setDeliveryMethod]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    const sanitizedValue = (() => {
      if (name === 'accountNumber') {
        // Remove non-numeric characters and limit length
        return value.replace(/\D/g, '').slice(0, 20);
      }
      if (name === 'accountName') {
        return value.toUpperCase();
      }
      return value;
    })();

    setFormData(prev => ({
      ...prev,
      [name]: sanitizedValue
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting) return;

    setIsSubmitting(true);

    try {
      // Save beneficiary details to context
      updateConversion({
        deliveryDetails: {
          bank: formData.bank,
          accountNumber: formData.accountNumber,
          accountName: formData.accountName,
          type: 'bank-transfer'
        }
      });

      // Wait for state to update
      await new Promise(resolve => setTimeout(resolve, 150));

      navigate('/dashboard/swap/crypto-payment');
    } catch (error) {
      console.error('Error saving bank details:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFormValid = formData.bank && formData.accountNumber && formData.accountName;

  return (
    <div className='mx-auto md:mx-0 w-full pt-20 md:pt-12 overflow-x-hidden'>
      <h2 className='text-[var(--primary-color)] md:text-5xl text-4xl font-bold'>Bank Transfer</h2>
      <p className='text-[var(--gray1-color)] text-[1rem] pt-4'>Input Beneficiary Details</p>

      <form onSubmit={handleSubmit} className='mt-6 mb-8 flex flex-col gap-y-6 w-full max-w-sm md:mx-0 text-[var(--primary-color)]'>
        
        {/* Bank Name Field */}
        <div className='flex flex-col gap-2'>
          <FormRow
            name="bank"
            value={formData.bank}
            onChange={handleChange}
            labelText='Bank'
            type='text'
            formVariant='standard'
            placeholder="Enter bank name"
            required
            inputClassName='w-full text-base'
          />
        </div>

        {/* Account Number Field */}
        <div className='flex flex-col gap-2'>
          <FormRow
            name="accountNumber"
            value={formData.accountNumber}
            onChange={handleChange}
            labelText='Account Number'
            type='text'
            formVariant='standard'
            placeholder="Enter account number"
            required
            inputProps={{
              inputMode: 'numeric',
              pattern: '[0-9]*'
            }}
            inputClassName='w-full text-base'
          />
        </div>

        {/* Account Name Field */}
        <div className='flex flex-col gap-2'>
          <FormRow
            name="accountName"
            value={formData.accountName}
            onChange={handleChange}
            labelText='Account Name'
            type='text'
            formVariant='standard'
            placeholder="Enter account holder name"
            required
            inputClassName='w-full text-base'
          />
        </div>

        {/* Submit Button */}
        <div className='w-full mt-8'>
          <Button
            label={isSubmitting ? 'Saving...' : 'Continue'}
            buttonVariant={isFormValid && !isSubmitting ? 'primary' : 'disabled'}
            image={!isFormValid || isSubmitting ? 
              <img src={disabledArrow} alt="arrow" className='w-6 h-6 md:w-8 md:h-8' /> : 
              <ArrowUp />
            }
            type="submit"
            disabled={!isFormValid || isSubmitting}
            className='w-full h-[52px] md:h-[56px] text-base font-normal shadow-md'
          />
        </div>
      </form>
    </div>
  );
}