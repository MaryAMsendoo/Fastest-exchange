import React, { useState } from 'react'
import FormRow from '../Components/molecules/FormRow'
import Button from '../Components/atoms/Button'
import disabledArrow from "../assets/disabledarrow.png"
import ArrowUp from '../Components/atoms/ArrowUp';
import { useNavigate } from 'react-router-dom';
import { useSwap } from '../Components/context/SwapContext';

export default function Cash() {
  const { setCashDetails, setDeliveryMethod } = useSwap();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    receiverName: '',
    receiverPhone: '',
    pickupLocation: '',
    additionalInstructions: ''
  });

  // Create specific change handlers for each field
  const handleReceiverNameChange = (e) => {
    setFormData(prev => ({ ...prev, receiverName: e.target.value }));
  };

  const handleReceiverPhoneChange = (e) => {
    setFormData(prev => ({ ...prev, receiverPhone: e.target.value }));
  };

  const handlePickupLocationChange = (e) => {
    setFormData(prev => ({ ...prev, pickupLocation: e.target.value }));
  };

  const handleAdditionalInstructionsChange = (e) => {
    setFormData(prev => ({ ...prev, additionalInstructions: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Submitting form data:', formData);
    
    // Set both delivery method and cash details together
    setDeliveryMethod('cash');
    setCashDetails(formData);
    
    // Navigate after a short delay to ensure state is updated
    setTimeout(() => {
      navigate('payment-method'); // Relative path since we're already in cash route
    }, 50);
  }

  // Check if all required fields are filled
  const isFormValid = formData.receiverName && formData.receiverPhone && formData.pickupLocation;

  return (
    <div className='md:pt-2 px-[2.5%] overflow-x-hidden relative'>
      <div className='flex justify-between'>
        <div>
          <h2 className='text-[var(--primary-color)] text-[1.5rem] font-[700]'>Cash Pickup</h2>
          <p className='text-gray-600 text-[.9rem] '>Input Beneficiary Details</p>
        </div>
        {/* receivers information card */}
        <div className='bg-pink-50 w-[200px] font-[600] rounded p-2 text-sm absolute right-0 top-0'>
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
              label='Continue'
              buttonVariant={isFormValid ? 'primary' : 'disabled'}
              image={!isFormValid ? <img src={disabledArrow} alt="arrow" className='w-4 h-4' /> : <ArrowUp />}
              type="submit"
              disabled={!isFormValid}
            />
          </div>
        </form>
      </div>
    </div>
  );
}