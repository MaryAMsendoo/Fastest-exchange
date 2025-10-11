import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Pin from '../Components/molecules/Pin';
import { useUser } from '../Components/auth/UserContext';
import Button from '../Components/atoms/Button';
import disabledarrow from "../assets/disabledarrow.png";
import useResetPin from '../hooks/useResetPin';

export default function ResetPin() {
  const { user } = useUser();
  const navigate = useNavigate();
  
  const {
    verifyingCurrentPin,
    currentPinError,
    verifyCurrentPin
  } = useResetPin();

  const [pinInput, setPinInput] = useState('');
  const [message, setMessage] = useState('');
  const [step, setStep] = useState(1); // 1: Current PIN, 2: New PIN

  const isPinComplete = pinInput.length === 4;

  const handleContinue = async () => {
    if (!isPinComplete) return;

    if (step === 1) {
      // Step 1: Verify current PIN
      await handleVerifyCurrentPin();
    } else if (step === 2) {
      // Step 2: Save new PIN and navigate to password
      handleSaveNewPin();
    }
  };

  const handleVerifyCurrentPin = async () => {
    try {
      const result = await verifyCurrentPin(pinInput);
      
      if (result.success) {
        setMessage('');
        setPinInput('');
        setStep(2); // Move to new PIN step
      } else {
        setMessage(result.error || 'Current PIN is incorrect');
        setPinInput('');
      }
    } catch (error) {
      setMessage('Failed to verify PIN. Please try again.');
      setPinInput('');
    }
  };

  const handleSaveNewPin = () => {
    // Store the new PIN temporarily and navigate to password verification
    localStorage.setItem('tempNewPin', pinInput);
    setPinInput('');
    navigate('password'); // Navigate to password verification
  };

  const getStepTitle = () => {
    switch (step) {
      case 1:
        return 'Enter Current PIN';
      case 2:
        return 'Enter New PIN';
      default:
        return 'Reset PIN';
    }
  };

  const getStepDescription = () => {
    switch (step) {
      case 1:
        return 'Enter your current PIN to continue';
      case 2:
        return 'Enter your new 4-digit PIN';
      default:
        return '';
    }
  };

  return (
    <div className='pt-2'>
      <h1 className='text-[#002455] md:text-[1.5rem] text-[1.3rem] font-[700]'>Reset PIN</h1>

      <p className='text-[1rem] text-gray-600 font-[500] mb-4'>
        {getStepTitle()}
      </p>

      <p className='text-[0.9rem] text-gray-500 mb-4'>
        {getStepDescription()}
      </p>

      <Pin 
        length={4} 
        onChange={setPinInput} 
        secure={true} 
        value={pinInput} 
      />

      {message && (
        <p className='mt-4 font-[500] text-[.9rem] text-red-600'>
          {message}
        </p>
      )}

      {currentPinError && (
        <p className='mt-4 font-[500] text-[.9rem] text-red-600'>
          {currentPinError}
        </p>
      )}

      <div className='md:w-[30%] w-full'>
        <Button
          label={verifyingCurrentPin ? 'Verifying...' : 'Continue'}
          image={<img src={disabledarrow} alt="continue" />}
          onClick={handleContinue}
          buttonVariant={isPinComplete && !verifyingCurrentPin ? 'primary' : 'disabled'}
          className='mt-5 w-full'
          disabled={!isPinComplete || verifyingCurrentPin}
        />
      </div>
    </div>
  );
}