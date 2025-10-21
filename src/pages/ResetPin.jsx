import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Pin from '../Components/molecules/Pin';
import Button from '../Components/atoms/Button';
import disabledarrow from "../assets/disabledarrow.png";
import Modal from '../Components/atoms/Modal';
import useResetPin from '../hooks/useResetPin';

export default function ResetPin() {
  const navigate = useNavigate();
  const { resettingPin, resetError, resetPin } = useResetPin();

  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [step, setStep] = useState(1);
  const [message, setMessage] = useState('');
  const [showModal, setShowModal] = useState(false);

  const handleContinue = async () => {
    setMessage('');

    if (step === 1 && currentPin.length === 4) {
      setStep(2);
    } else if (step === 2 && newPin.length === 4) {
      if (newPin === currentPin) {
        setMessage('New PIN cannot be the same as current PIN');
        return;
      }
      setStep(3);
    } else if (step === 3 && confirmPin.length === 4) {
      await handleResetPin();
    } else {
      setMessage('Please enter complete PIN');
    }
  };

  const handleResetPin = async () => {
  if (newPin !== confirmPin) {
    setMessage('New PIN and confirmation do not match');
    return;
  }

  try {
    const result = await resetPin(currentPin, newPin, confirmPin);
    
    if (result.success) {
      setShowModal(true);
    } else {
      setMessage(result.error || 'Failed to reset PIN');
      
      // More specific error handling
      const errorLower = result.error.toLowerCase();
      if (errorLower.includes('old pin') || 
          errorLower.includes('current pin') || 
          errorLower.includes('incorrect') ||
          errorLower.includes('attempt')) {
        setStep(1);
        setCurrentPin('');
      }
    }
  } catch (error) {
    setMessage('An error occurred. Please try again.');
  }
};

  const handleModalClose = () => {
    setShowModal(false);
    navigate('/dashboard/settings');
  };

  const handleBack = () => {
    setMessage('');
    
    if (step > 1) {
      setStep(step - 1);
      // Clear the next step's PIN
      if (step === 2) setNewPin('');
      if (step === 3) setConfirmPin('');
    } else {
      navigate(-1);
    }
  };

  const getCurrentPin = () => {
    return [currentPin, newPin, confirmPin][step - 1];
  };

  const setCurrentPinValue = (pin) => {
    const setters = [setCurrentPin, setNewPin, setConfirmPin];
    setters[step - 1](pin);
    if (message) setMessage('');
  };

  const stepConfig = {
    1: { title: 'Enter Current PIN', description: 'Enter your current 4-digit PIN' },
    2: { title: 'Enter New PIN', description: 'Enter your new 4-digit PIN' },
    3: { title: 'Confirm New PIN', description: 'Confirm your new 4-digit PIN' }
  };

  const getButtonLabel = () => {
    if (resettingPin) return 'Processing...';
    return step === 3 ? 'Reset PIN' : 'Continue';
  };

  const isPinComplete = getCurrentPin().length === 4;

  return (
    <div className='pt-2'>
      <button 
        onClick={handleBack}
        className="mb-4 text-[#002455] font-[500] flex items-center hover:opacity-70"
      >
        ← Back
      </button>

      <h1 className='text-[#002455] md:text-[1.5rem] text-[1.3rem] font-[700]'>Reset PIN</h1>

      <p className='text-[1rem] text-gray-600 font-[500] mb-4'>
        {stepConfig[step].title}
      </p>

      <p className='text-[0.9rem] text-gray-500 mb-4'>
        {stepConfig[step].description}
      </p>

      <Pin 
        length={4} 
        onChange={setCurrentPinValue} 
        secure={true} 
        value={getCurrentPin()} 
      />

      {(message || resetError) && (
        <p className='mt-4 font-[500] text-[.9rem] text-red-600'>
          {message || resetError}
        </p>
      )}

      <div className='md:w-[30%] w-full'>
        <Button
          label={getButtonLabel()}
          image={<img src={disabledarrow} alt="continue" />}
          onClick={handleContinue}
          buttonVariant={isPinComplete && !resettingPin ? 'primary' : 'disabled'}
          className='mt-5 w-full'
          disabled={!isPinComplete || resettingPin}
        />
      </div>

      {/* Success Modal */}
      {showModal && (
        <Modal 
          title='PIN Changed Successfully!' 
          message='Your PIN has been updated successfully. Kindly use this new PIN for subsequent transaction validation.'
          onContinue={handleModalClose}
        />
      )}
    </div>
  );
}