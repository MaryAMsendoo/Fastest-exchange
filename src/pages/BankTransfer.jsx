// src/components/BankTransfer.js
import React, { useEffect, useState } from 'react';
import FormRow from '../Components/molecules/FormRow';
import Button from '../Components/atoms/Button';
import disabledArrow from "../assets/disabledarrow.png";
import ArrowUp from '../Components/atoms/ArrowUp';
import { useNavigate } from 'react-router-dom';
import { useSwap } from '../context/SwapContext';
import useGet from '../hooks/useGet';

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

  // Use useGet hook to fetch banks 
  const { data: banksData, loading: loadingBanks, error: bankError, refetch: refetchBanks } = useGet(
    '/banks/',
    {},
    [],
    { manual: false } // Auto-fetch on mount
  );

  useEffect(() => {
    // Set delivery method when component mounts
    setDeliveryMethod('bank-transfer');
  }, [setDeliveryMethod]);

  // Debug state updates
  useEffect(() => {
    console.log('BankTransfer - Current deliveryDetails:', conversion.deliveryDetails);
  }, [conversion.deliveryDetails]);

  // Log banks data for debugging
  // useEffect(() => {
  //   if (banksData) {
  //     console.log('Banks data loaded from API:', banksData);
  //   }
  // }, [banksData]);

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
      console.log('Saving bank transfer details:', formData);
      
      // Get selected bank name for display - matches the API structure: [{ name: "Access Bank", code: "044" }]
      const selectedBank = banksData?.find(bank => bank.code === formData.bank);
      
      // Save beneficiary details to context
      updateConversion({
        deliveryDetails: {
          ...formData,
          bankName: selectedBank?.name || formData.bank,
          type: 'bank-transfer'
        }
      });

      // Wait for state to update
      await new Promise(resolve => setTimeout(resolve, 150));
      
      // Additional safety check - verify data was saved
      if (conversion.deliveryDetails?.accountName === formData.accountName) {
        console.log('State update verified, navigating...');
        navigate('payment-method');
      } else {
        console.log('State not updated yet, waiting...');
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
        {/* Bank Select Field with API Data */}
        <div className="flex flex-col gap-2">
          <label htmlFor="bank" className="text-[1rem] font-medium text-gray-600">
            Bank
          </label>
          
          <select
            id="bank"
            name="bank"
            value={formData.bank}
            onChange={handleChange}
            className="w-full px-4 py-4 rounded shadow focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-[#F7F7F7] text-gray-800 placeholder:text-[.9rem] placeholder:text-gray-300 disabled:bg-gray-100 disabled:cursor-not-allowed"
            required
            disabled={loadingBanks}
          >
            <option value="">
              {loadingBanks ? 'Loading banks...' : bankError ? 'Failed to load banks' : 'Select Bank'}
            </option>
            
            {/* Direct mapping from API response: [{ name: "Access Bank", code: "044" }] */}
            {banksData?.map((bank) => (
              <option 
                key={bank.code} 
                value={bank.code}
              >
                {bank.name}
              </option>
            ))}
          </select>
          
          {/* Loading and Error States */}
          {loadingBanks && (
            <p className="text-blue-600 text-sm flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></span>
              Loading banks...
            </p>
          )}
          
          {bankError && (
            <div className="flex flex-col gap-2">
              <p className="text-red-500 text-sm">
                {bankError.includes('500') ? 'Bank service temporarily unavailable' : bankError}
              </p>
              <button
                type="button"
                onClick={refetchBanks}
                className="text-blue-600 text-sm underline hover:text-blue-700 self-start"
                disabled={loadingBanks}
              >
                {loadingBanks ? 'Retrying...' : 'Retry'}
              </button>
            </div>
          )}

          {/* Show loaded banks count */}
          {banksData && banksData.length > 0 && (
            <p className="text-xs text-gray-500">
              Loaded {banksData.length} banks
            </p>
          )}
        </div>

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
            disabled={!isFormValid || isSubmitting || loadingBanks}
          />
        </div>
      </form>
    </div>
  );
}