import React, { useState, useEffect } from 'react'
import FormRow from '../Components/molecules/FormRow'
import Button from '../Components/atoms/Button'
import disabledArrow from "../assets/disabledarrow.png"
import ArrowUp from '../Components/atoms/ArrowUp';
import { useNavigate } from 'react-router-dom';
import { useSwap } from '../context/SwapContext';

export default function Cash() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { setDeliveryMethod, updateConversion, conversion } = useSwap();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    receiverName: '',
    receiverPhone: '',
    pickupLocation: '',
    additionalInstructions: ''
  });

  // Set delivery method when component mounts
  useEffect(() => {
    setDeliveryMethod('cash');
  }, [setDeliveryMethod]);

  // Debug state updates
  useEffect(() => {
    console.log('📊 Cash - Current deliveryDetails:', conversion.deliveryDetails);
  }, [conversion.deliveryDetails]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  // In Cash.js - Update handleSubmit with additional safety
const handleSubmit = async (e) => {
  e.preventDefault();
  
  if (isSubmitting) return; // Prevent double submission
  
  setIsSubmitting(true);
  
  try {
    console.log('💾 Saving cash pickup details:', formData);
    
    // Save to SwapContext using updateConversion
    updateConversion({
      deliveryDetails: {
        ...formData,
        type: 'cash'
      }
    });

    // ✅ Wait for state to update (React state updates are asynchronous)
    await new Promise(resolve => setTimeout(resolve, 150));
    
    // ✅ Additional safety check - verify data was saved
    if (conversion.deliveryDetails?.receiverName === formData.receiverName) {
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

  // Check if all required fields are filled
  const isFormValid = formData.receiverName && formData.receiverPhone && formData.pickupLocation;

  return (
    <div className='md:pt-8 pt-12 px-[2.5%] overflow-x-hidden relative'>
      <div className='flex justify-between flex-col md:flex-row'>
        <div>
          <h2 className='text-[var(--primary-color)] text-4xl md:text-5xl font-bold'>Cash </h2>
          <p className='text-gray-600 text-[.9rem] pt-4'>Input beneficiary details for your selected option</p>
        </div>
        {/* receivers information card */}
        <div className='bg-pink-50 md:w-[300px] w-[220px] font-[600] rounded p-2 md:text-sm text-xs absolute right-0 top-5'>
          <p><span className='text-[var(--secondary-color)]'> Receivers will contact our agent to receive cash via: </span> hello@fastest.exchange <span className='text-[var(--secondary-color)]'>or Call:</span> +256780433930</p>
        </div>
      </div>
      
      <div>
        <form onSubmit={handleSubmit} className='mt-6 mb-8 w-sm flex flex-col gap-y-6 text-[var(--primary-color)] '>
          <FormRow
            name="receiverName"
            value={formData.receiverName}
            onChange={handleChange}
            type='text'
            labelText="Receiver's Name"
            formVariant='standard'
            placeholder="e.g John Doe"
            required
          />

          <FormRow
            name="receiverPhone"
            value={formData.receiverPhone}
            onChange={handleChange}
            labelText="Receiver's Phone Number"
            type='tel'
            formVariant='standard'
            placeholder="e.g. +256780433930"
            required
          />

          <FormRow
            name="pickupLocation"
            value={formData.pickupLocation}
            onChange={handleChange}
            labelText='Pickup Location'
            type='text'
            formVariant='standard'
            placeholder="e.g. Main Branch Kampala"
            required
          />

          <FormRow
            name="additionalInstructions"
            value={formData.additionalInstructions}
            onChange={handleChange}
            labelText='Additional Instructions'
            type='text'
            formVariant='standard'
            placeholder="e.g. Ask for ID verification"
            multiline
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
    </div>
  );
}