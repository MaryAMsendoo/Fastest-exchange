import React, { useState, useEffect } from 'react';
import FormRow from '../Components/molecules/FormRow';
import Button from '../Components/atoms/Button';
import disabledArrow from "../assets/disabledarrow.png";
import ArrowUp from '../Components/atoms/ArrowUp';
import { useNavigate } from 'react-router-dom';
import { useSwap } from '../context/SwapContext';
import PhoneInput from '../Components/molecules/PhoneInput'; // Import your PhoneInput
import useIPGeolocation from '../hooks/useIPGeolocation'; // Import the hook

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

  // Use the IP geolocation hook
  const detectedCountry = useIPGeolocation('UG'); // Default to Uganda if detection fails

  useEffect(() => {
    setDeliveryMethod('cash');
  }, [setDeliveryMethod]);

  // Auto-format phone number with detected country code
  useEffect(() => {
    // If we have a phone number but no country code, prepend the detected one
    if (formData.receiverPhone && !formData.receiverPhone.startsWith('+') && !detectedCountry.loading) {
      const formattedPhone = detectedCountry.dialCode + formData.receiverPhone.replace(/\D/g, '');
      setFormData(prev => ({
        ...prev,
        receiverPhone: formattedPhone
      }));
    }
  }, [detectedCountry.dialCode, detectedCountry.loading]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  // Handle phone number change from PhoneInput component
  const handlePhoneChange = (phoneNumber) => {
    setFormData(prev => ({
      ...prev,
      receiverPhone: phoneNumber
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting) return;

    setIsSubmitting(true);

    try {
      const deliveryDetails = {
        recipientName: formData.receiverName,
        recipientPhone: formData.receiverPhone,
        location: formData.pickupLocation,
        additionalInfo: formData.additionalInstructions,
        detectedCountry: detectedCountry.code // Optional: include detected country
      };

      updateConversion({
        deliveryDetails: deliveryDetails
      });

      await new Promise(resolve => setTimeout(resolve, 200));

      navigate('/dashboard/swap/payment-method');

    } catch (error) {
      console.error('Submission error:', error);
    } finally {
      setIsSubmitting(false);
    }
  }

  const isFormValid = formData.receiverName && formData.receiverPhone && formData.pickupLocation;

  return (
    <div className='md:pt-10 pt-20 md:px-4 overflow-x-hidden w-full max-w-full relative'>
      <div className='flex justify-between flex-col lg:flex-row gap-4 mb-6 lg:mb-0'>
        <div className='flex-1'>
          <h2 className='text-[var(--primary-color)] text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold'>
            Cash
          </h2>
          <p className='text-gray-600 text-sm sm:text-base pt-4'>
            Input beneficiary details for your selected option
          </p>
        </div>

        {/* Receivers information card */}
        <div className='bg-pink-50 w-full max-w-full sm:max-w-[280px] lg:max-w-[300px] lg:absolute lg:right-0 lg:top-5 font-[600] rounded p-3 text-xs sm:text-sm'>
          <p className='break-words'>
            <span className='text-[var(--secondary-color)]'>
              Receivers will contact our agent to receive cash via:{' '}
            </span>
            <span className='break-all'>hello@fastest.exchange</span>
            <span className='text-[var(--secondary-color)]'> or Call: </span>
            <span className='whitespace-nowrap'>+256780433930</span>
          </p>
        </div>
      </div>

      <div>
        <form onSubmit={handleSubmit} className='mt-6 mb-8 w-full max-w-full sm:max-w-md flex flex-col gap-y-6 text-[var(--primary-color)]'>
          <FormRow
            name="receiverName"
            value={formData.receiverName}
            onChange={handleChange}
            type='text'
            labelText="Recipient's Name"
            formVariant='standard'
            placeholder="e.g John Doe"
            required
          />

          {/* Replace the regular FormRow with PhoneInput */}
          <div className="w-full">
            <label className="block text-[1rem] font-medium text-gray-500 mb-2">
              Recipient's Phone Number
            </label>
            <PhoneInput
              value={formData.receiverPhone}
              onChange={handlePhoneChange}
              presetCountryCode={detectedCountry.dialCode}
              disabled={detectedCountry.loading}
            />

          </div>

          <FormRow
            name="pickupLocation"
            value={formData.pickupLocation}
            onChange={handleChange}
            labelText='Location'
            type='text'
            formVariant='standard'
            placeholder="e.g. Main Branch Kampala"
            required
          />

          <FormRow
            name="additionalInstructions"
            value={formData.additionalInstructions}
            onChange={handleChange}
            labelText='Narration'
            type='text'
            formVariant='standard'
            placeholder="e.g. Ask for ID verification"
            multiline
          />

          <div className='w-full max-w-[200px] sm:max-w-[180px]'>
            <Button
              label={isSubmitting ? 'Saving...' : 'Continue'}
              buttonVariant={isFormValid && !isSubmitting ? 'primary' : 'disabled'}
              image={!isFormValid || isSubmitting ?
                <img src={disabledArrow} alt="arrow" className='w-8 h-8' /> :
                <ArrowUp />
              }
              type="submit"
              disabled={!isFormValid || isSubmitting || detectedCountry.loading}
            />
          </div>
        </form>
      </div>
    </div>
  );
}