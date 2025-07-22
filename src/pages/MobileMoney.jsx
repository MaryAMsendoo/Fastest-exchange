import React, { useEffect, useState } from 'react'
import FormRow from '../Components/molecules/FormRow';
import mtnIcon from "../assets/mtnIcon.png";
import airtelIcon from "../assets/airtelIcon.png";
import Button from "../Components/atoms/Button";
import ArrowUp from '../Components/atoms/ArrowUp';
import disabledArrow from "../assets/disabledarrow.png";
import { useDeliveryContext } from '../Components/auth/DeliveryContext';
import { useNavigate } from 'react-router-dom';

const MobileMoney = () => {
  const [selectedNetwork, setSelectedNetwork] = useState('mtn');
  const { formData: contextData, saveFormData } = useDeliveryContext(); // Fixed: same pattern as BankTransfer
  const [formData, setFormData] = useState({
    network: "mtn",
    number: "",
    name: "",
    narration: "",
  });
  const navigate = useNavigate();

  // Load saved data from context when component mounts (same pattern as BankTransfer)
  useEffect(() => {
    if (contextData.mobile) {
      setFormData(contextData.mobile);
      // Set the selected network based on saved data
      setSelectedNetwork(contextData.mobile.network || 'mtn');
    }
  }, [contextData.mobile]);

  // Update formData.network when selectedNetwork changes
  useEffect(() => {
    setFormData(prevData => ({
      ...prevData,
      network: selectedNetwork
    }));
  }, [selectedNetwork]);

  const handleSubmit = (e) => {
    e.preventDefault();
    // Save to context with the current network selection
    const mobileData = {
      ...formData,
      network: selectedNetwork
    };
    saveFormData('mobile', mobileData);
    console.log('Form submitted:', mobileData);
    navigate('payment-method');
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  }

  const handleNetworkSelection = (network) => {
    setSelectedNetwork(network);
  }

  // Check if all required fields are filled (same pattern as BankTransfer)
  const isFormValid = formData.network && formData.number && formData.name;

  return (
    <div className='md:pt-2 px-[2.5%] overflow-x-hidden'>
      <h2 className='text-[var(--primary-color)] text-[1.5rem] font-[700]'>Mobile Money Transfer</h2>
      <p className='text-gray-600 text-[.9rem]'>Input Beneficiary Details</p>

      <div>
        <form onSubmit={handleSubmit} className='mt-6 mb-8 flex flex-col gap-y-6 text-[var(--primary-color)]'>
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
          <div className='w-sm'>
            <FormRow
              name="number"
              value={formData.number}
              onChange={(e) => handleChange({ target: { name: 'number', value: e.target.value } })}
              type='number'
              labelText='Mobile Money Number'
              formVariant='standard'
              placeholder="e.g. 080234433333"
              required
            />
          </div>

          <div className='w-sm'>
            <FormRow
              name="name"
              value={formData.name}
              onChange={(e) => handleChange({ target: { name: 'name', value: e.target.value } })}
              type='text'
              labelText='Mobile Money Name'
              formVariant='standard'
              placeholder="e.g. John Doe"
              required
            />
          </div>

          <div className='w-sm'>
            <FormRow
              name="narration"
              value={formData.narration}
              onChange={(e) => handleChange({ target: { name: 'narration', value: e.target.value } })}
              type='text'
              labelText='Narration'
              formVariant='standard'
              placeholder="e.g. House Allowance"
            />
          </div>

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
  )
}

export default MobileMoney