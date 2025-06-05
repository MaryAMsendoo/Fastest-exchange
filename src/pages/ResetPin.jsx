import React, { useState, useEffect } from 'react';
import Pin from '../Components/molecules/Pin';
import { useUser } from '../Components/auth/UserContext';
import Button from '../Components/atoms/Button';
import disabled from '../assets/disabledarrow.png';
import active from '../assets/arrowrotate.png';
import { useNavigate } from 'react-router-dom';

export default function ResetPin() {
  const { user, setUser } = useUser();
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // Step 1: current PIN, Step 2: new PIN
  const [message, setMessage] = useState('');
  const [pinInput, setPinInput] = useState('');

  const isPinComplete = pinInput.length === 4;

  const handleContinueCurrent = () => {
    if (pinInput === user?.pin) {
      setMessage('');
      setPinInput('');
      setStep(2);
    } else {
      setMessage('Current PIN does not match. Try again.');
      setPinInput('');
    }
  };

  const handleContinueNew = () => {
    // Save new pin temporarily
    const updatedUser = { ...user, tempPin: pinInput };
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));

    // Clear and redirect immediately
    setPinInput('');
    setMessage('');
    navigate('password'); // This will go to /security/reset-pin/password
  };

  return (
    <div className='pt-2'>
      <h1 className='text-[#002455] md:text-[1.5rem] text-[1.3rem] font-[700]'>Reset PIN</h1>

      {(step === 1 || step === 2) && (
        <>
          <p className='text-[1rem] text-gray-600 font-[500] mb-4'>
            {step === 1 ? 'Enter Current PIN' : 'Enter Your New PIN'}
          </p>

          <Pin length={4} onChange={setPinInput} secure={true} value={pinInput} />

          {message && (
            <p className='mt-4 font-[500] text-[.9rem] text-red-600'>
              {message}
            </p>
          )}

          <div className='md:w-[30%] w-full'>
            <Button
              label='Continue'
             image={<img src={isPinComplete ? active : disabled} alt='continue'/>}
              onClick={step === 1 ? handleContinueCurrent : handleContinueNew}
              buttonVariant={isPinComplete ? 'primary' : 'disabled'}
              className='mt-5 w-full'
            />
          </div>
        </>
      )}
      
      {/* Add Outlet to render nested routes */}
      {/* <Outlet /> */}
    </div>
  );
}