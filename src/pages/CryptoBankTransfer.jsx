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
  const { setDeliveryMethod, updateConversion, conversion } = useSwap();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    address: '',
    narration: '',
    name: ''
  });

  useEffect(() => {
    // Set delivery method when component mounts - default to existing conversion delivery method
    // or a reasonable crypto network (trc20) if nothing chosen yet
    setDeliveryMethod(conversion?.deliveryMethod || 'trc20');
  }, [setDeliveryMethod, conversion?.deliveryMethod]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    const sanitizedValue = (() => {
      if (name === 'address') {
        // Trim whitespace from wallet address
        return value.trim();
      }
      if (name === 'narration') {
        // Limit narration to a reasonable length
        return value.slice(0, 120);
        }
        if (name === 'name') {
          // Trim whitespace for recipient name and limit length
          return value.trim().slice(0, 64);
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
      // Save crypto beneficiary details to context
      const deliveryType = conversion?.deliveryMethod || 'crypto';

      updateConversion({
        deliveryDetails: {
          address: formData.address,
          // include a recipient name so the Receipt shows the receiver
          accountName: formData.name,
          name: formData.name,
          narration: formData.narration,
          type: deliveryType
        }
      });

      // Wait for state to update
      await new Promise(resolve => setTimeout(resolve, 150));

      navigate('/dashboard/swap/crypto-payment');
    } catch (error) {
      console.error('Error saving delivery details:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // require recipient name as part of validation so it appears on receipt
  const isFormValidWithName = Boolean(formData.address && formData.address.length > 3 && formData.name && formData.name.trim() !== '');

  return (
    <div className='mx-auto md:mx-0 w-full pt-20 md:pt-12 overflow-x-hidden'>
      <h2 className='text-[var(--primary-color)] md:text-5xl text-4xl font-bold'>Crypto Transfer</h2>
      <p className='text-[var(--gray1-color)] text-[1rem] pt-4'>Input beneficiary wallet address and optional narration</p>

      <form onSubmit={handleSubmit} className='mt-6 mb-8 flex flex-col gap-y-6 w-full max-w-sm md:mx-0 text-[var(--primary-color)]'>
        
        {/* Wallet Address Field */}

        {/* Crypto Address Field */}
        <div className='flex flex-col gap-2'>
          <FormRow
            name="address"
            value={formData.address}
            onChange={handleChange}
            labelText='Wallet Address'
            type='text'
            formVariant='standard'
            placeholder="Enter recipient's wallet address"
            required
            inputClassName='w-full text-base'
          />
        </div>

        {/* Recipient Name */}
        <div className='flex flex-col gap-2'>
          <FormRow
            name="name"
            value={formData.name}
            onChange={handleChange}
            labelText="Recipient Name"
            type='text'
            formVariant='standard'
            placeholder="e.g. John Doe"
            required
            inputClassName='w-full text-base'
          />
        </div>

        {/* Narration Field */}
        <div className='flex flex-col gap-2'>
          <FormRow
            name="narration"
            value={formData.narration}
            onChange={handleChange}
            labelText='Narration'
            type='text'
            formVariant='standard'
            placeholder="Optional: transaction narration"
            inputClassName='w-full text-base'
          />
        </div>

        {/* Submit Button */}
        <div className='w-full mt-8'>
          <Button
            label={isSubmitting ? 'Saving...' : 'Continue'}
            buttonVariant={isFormValidWithName && !isSubmitting ? 'primary' : 'disabled'}
            image={!isFormValidWithName || isSubmitting ? 
              <img src={disabledArrow} alt="arrow" className='w-6 h-6 md:w-8 md:h-8' /> : 
              <ArrowUp />
            }
            type="submit"
            disabled={!isFormValidWithName || isSubmitting}
            className='w-full h-[52px] md:h-[56px] text-base font-normal shadow-md'
          />
        </div>
      </form>
    </div>
  );
}