import React, { useEffect, useState } from 'react';
import FormRow from '../Components/molecules/FormRow';
import mtnIcon from "../assets/mtnIcon.png";
import airtelIcon from "../assets/airtelIcon.png";
import Button from "../Components/atoms/Button";
import ArrowUp from '../Components/atoms/ArrowUp';
import disabledArrow from "../assets/disabledarrow.png";
import { useNavigate } from 'react-router-dom';
import { useSwap } from '../context/SwapContext';

const MobileMoney = () => {
  const [selectedNetwork, setSelectedNetwork] = useState('mtn');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { setDeliveryMethod, updateConversion, conversion } = useSwap();
  const [formData, setFormData] = useState({
    network: "mtn",
    number: "",
    name: "",
    narration: "",
  });
  const navigate = useNavigate();

  useEffect(() => {
    // Set delivery method when component mounts
    setDeliveryMethod('mobile-money');
  }, [setDeliveryMethod]);

  // Update formData.network when selectedNetwork changes
  useEffect(() => {
    setFormData(prevData => ({
      ...prevData,
      network: selectedNetwork
    }));
  }, [selectedNetwork]);

  // Debug state updates
  useEffect(() => {
    console.log(' MobileMoney - Current deliveryDetails:', conversion.deliveryDetails);
  }, [conversion.deliveryDetails]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting) return; // Prevent double submission

    setIsSubmitting(true);

    try {
      //  Ensure all required fields are included
      const mobileData = {
        network: selectedNetwork,
        number: formData.number,
        name: formData.name,
        narration: formData.narration,
        type: 'mobile-money'
      };

      console.log(' Saving mobile money details:', mobileData);

      //  Save to SwapContext using updateConversion
      updateConversion({
        deliveryDetails: mobileData
      });

      //  Wait for state to update (React state updates are asynchronous)
      await new Promise(resolve => setTimeout(resolve, 150));

      //  Additional safety check - verify data was saved
      if (conversion.deliveryDetails?.name === formData.name) {
        console.log(' State update verified, navigating...');
        navigate('/dashboard/swap/payment-method/mobile-money');
      } else {
        console.log(' State not updated yet, waiting...');
        // Wait a bit more and try again
        await new Promise(resolve => setTimeout(resolve, 100));
        navigate('/dashboard/swap/payment-method');
      }
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setIsSubmitting(false);
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === 'number') {
      const numbersOnly = value.replace(/\D/g, '');
      setFormData({
        ...formData,
        [name]: numbersOnly
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  }


  const handleNetworkSelection = (network) => {
    setSelectedNetwork(network);
  }

  const isFormValid = formData.network && formData.number && formData.name;

  return (
    <div className='md:pt-8 px-[2.5%] pt-12 overflow-x-hidden'>
      <h2 className='text-[var(--primary-color)] md:text-5xl md:pt-1 pt-4 text-4xl font-bold'>Mobile Money</h2>
      <p className='text-gray-600 text-[.9rem] pt-4'>Input beneficiary details for your selected option</p>

      <div>
        <form onSubmit={handleSubmit} className='mt-6 mb-8 flex flex-col w-full gap-y-6 text-[var(--primary-color)]'>
          {/* Network Selection Tabs */}
          <div className='my-8 border-b border-gray-400 w-[70%] flex flex-col md:flex-row gap-5 text-sm font-[600] text-gray-600'>
            <div
              onClick={() => handleNetworkSelection('mtn')}
              className={`relative p-4 cursor-pointer transition-all duration-300 hover:bg-gray-50 ${selectedNetwork === 'mtn' ? 'text-gray-900' : 'text-gray-600 hover:text-gray-900'
                }`}
            >
              <p className='flex gap-x-2'>
                <img src={mtnIcon} alt="MTN" className='w-10 h-6' />
                <span>MTN Mobile Money</span>
              </p>

              {/* Active Pink Underline */}
              <div className={`absolute bottom-0 left-0 right-0 h-1 bg-pink-600 transition-all duration-300 ${selectedNetwork === 'mtn' ? 'opacity-100' : 'opacity-0'
                }`} />
            </div>

            <div
              onClick={() => handleNetworkSelection('airtel')}
              className={`relative p-4 cursor-pointer transition-all duration-300 hover:bg-gray-50 ${selectedNetwork === 'airtel' ? 'text-gray-900' : 'text-gray-600 hover:text-gray-900'
                }`}
            >
              <p className='flex gap-x-2'>
                <img src={airtelIcon} alt="Airtel" className='w-8 h-5' />
                <span>Airtel Money</span>
              </p>

              {/* Active Pink Underline */}
              <div className={`absolute bottom-0 left-0 right-0 h-1 bg-pink-600 transition-all duration-300 ${selectedNetwork === 'airtel' ? 'opacity-100' : 'opacity-0'
                }`} />
            </div>
          </div>

          {/* Form Fields */}
<div className='w-full max-w-full sm:max-w-md'>
            <FormRow
              name="number"
              value={formData.number}
              onChange={handleChange}
              type='text'
              labelText='Mobile Money Number'
              formVariant='standard'
              placeholder="e.g. 080234433333"
              required
            />
          </div>

<div className='w-full max-w-full sm:max-w-md'>
            <FormRow
              name="name"
              value={formData.name}
              onChange={handleChange}
              type='text'
              labelText='Mobile Money Name'
              formVariant='standard'
              placeholder="e.g. John Doe"
              required
            />
          </div>

<div className='w-full max-w-full sm:max-w-md'>
            <FormRow
              name="narration"
              value={formData.narration}
              onChange={handleChange}
              type='text'
              labelText='Narration'
              formVariant='standard'
              placeholder="e.g. House Allowance"
            />
          </div>

          <div className='md:w-[180px] w-[200px]'>
            <Button
              label={isSubmitting ? 'Saving...' : 'Continue'}
              buttonVariant={isFormValid && !isSubmitting ? 'primary' : 'disabled'}
              image={!isFormValid || isSubmitting ? <img src={disabledArrow} alt="arrow" className='w-8 h-8' /> : <ArrowUp />}
              type="submit"
              disabled={!isFormValid || isSubmitting}
            />
          </div>
        </form>
      </div>
    </div>
  );
}

export default MobileMoney;