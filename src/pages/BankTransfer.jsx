// src/components/BankTransfer.js
import React, { useEffect, useState } from 'react';
import FormRow from '../Components/molecules/FormRow';
import Button from '../Components/atoms/Button';
import disabledArrow from "../assets/disabledarrow.png";
import ArrowUp from '../Components/atoms/ArrowUp';
import { useNavigate } from 'react-router-dom';
import { useSwap } from '../context/SwapContext';

export default function BankTransfer() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { setDeliveryMethod, updateConversion, conversion } = useSwap();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    bank: '',
    accountNumber: '',
    accountName: '',
    narration: ''
  });

  useEffect(() => {
    // Set delivery method when component mounts
    setDeliveryMethod('bank-transfer');
  }, [setDeliveryMethod]);

  // Debug state updates
  useEffect(() => {
    console.log('📊 BankTransfer - Current deliveryDetails:', conversion.deliveryDetails);
  }, [conversion.deliveryDetails]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (isSubmitting) return; // Prevent double submission
    
    setIsSubmitting(true);
    
    try {
      console.log('💾 Saving bank transfer details:', formData);
      
      // Save beneficiary details to context
      updateConversion({
        deliveryDetails: {
          ...formData,
          type: 'bank-transfer'
        }
      });

      // ✅ Wait for state to update (React state updates are asynchronous)
      await new Promise(resolve => setTimeout(resolve, 150));
      
      // ✅ Additional safety check - verify data was saved
      if (conversion.deliveryDetails?.accountName === formData.accountName) {
        console.log('✅ State update verified, navigating...');
        navigate('payment-method');
      } else {
        console.log('🔄 State not updated yet, waiting...');
        // Wait a bit more and try again
        await new Promise(resolve => setTimeout(resolve, 100));
        navigate('payment-method');
      }
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setIsSubmitting(false);
    }
  }

  const isFormValid = formData.bank && formData.accountNumber && formData.accountName;

  return (
    <div className='md:pt-2 px-[2.5%] overflow-x-hidden'>
      <h2 className='text-[var(--primary-color)] text-[1.5rem] font-[700]'>Bank Transfer</h2>
      <p className='text-gray-600 text-[.9rem] '>Input Beneficiary Details</p>

      <form onSubmit={handleSubmit} className='mt-6 mb-8 flex flex-col gap-y-6 w-sm text-[var(--primary-color)] '>
        <FormRow
          name="bank"
          value={formData.bank}
          onChange={handleChange}
          type='text'
          labelText='Bank'
          formVariant='standard'
          placeholder="Recipient's Bank Name"
          required
        />

        <FormRow
          name="accountNumber"
          value={formData.accountNumber}
          onChange={handleChange}
          labelText='Account Number'
          type='number'
          formVariant='standard'
          placeholder="e.g. 123456678999"
          required
        />

        <FormRow
          name="accountName"
          value={formData.accountName}
          onChange={handleChange}
          labelText='Account Name'
          type='text'
          formVariant='standard'
          placeholder="e.g. John Doe"
          required
        />

        <FormRow
          name="narration"
          value={formData.narration}
          onChange={handleChange}
          labelText='Narration'
          type='text'
          formVariant='standard'
          placeholder="e.g. Housing Allowance"
        />

        <div className='md:w-[180px] w-[200px]'>
          <Button
            label={isSubmitting ? 'Saving...' : 'Continue'}
            buttonVariant={isFormValid && !isSubmitting ? 'primary' : 'disabled'}
            image={!isFormValid || isSubmitting ? <img src={disabledArrow} alt="arrow" className='w-4 h-4' /> : <ArrowUp />}
            type="submit"
            disabled={!isFormValid || isSubmitting}
          />
        </div>
      </form>
    </div>
  );
}