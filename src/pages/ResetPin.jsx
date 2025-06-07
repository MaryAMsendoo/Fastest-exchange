import React, { useState } from 'react';
import Pin from '../Components/molecules/Pin';
import { useUser } from '../Components/auth/UserContext';
import Button from '../Components/atoms/Button';
import { useNavigate } from 'react-router-dom';
import disabled from '../assets/disabledarrow.png';
import active from '../assets/arrowrotate.png';

export default function ResetPin() {
  const { user, updateUser, getSignupData, completeSignup } = useUser();
  const navigate = useNavigate();
  
  // 1 = enter current PIN, 2 = enter new PIN
  const [step, setStep] = useState(1);
  const [pinInput, setPinInput] = useState('');
  const [message, setMessage] = useState('');
  
  const isPinComplete = pinInput.length === 4;
  
  const handleContinue = () => {
    if (step === 1) {
      // Get current PIN from user or signupData
      let currentPin = user?.tempPin;
      
      // If no PIN in user object, check signupData
      if (!currentPin) {
        const signupData = getSignupData();
        currentPin = signupData?.tempPin;
        
        // If found in signupData, complete the signup to merge data
        if (currentPin) {
          completeSignup();
        }
      }
      
      if (!currentPin) {
        setMessage('No existing PIN found. Please contact support.');
        return;
      }
      
      if (pinInput === currentPin) {
        setMessage('');
        setPinInput('');
        setStep(2);
      } else {
        setMessage('Current PIN does not match. Please try again.');
        setPinInput('');
      }
    } else if (step === 2) {
      // Store the new PIN temporarily and navigate to password confirmation
      const updateSuccess = updateUser({ tempPin: pinInput });
      
      if (updateSuccess) {
        // Navigate to password confirmation page
        navigate('password');
      } else {
        setMessage('Failed to process. Please try again.');
      }
    }
  };
  
  const handleBackToStep1 = () => {
    setStep(1);
    setPinInput('');
    setMessage('');
  };
  
  return (
    <div className="pt-2">
      <h1 className="text-[#002455] md:text-[1.5rem] text-[1.3rem] font-[700]">
        Reset PIN
      </h1>
      
      <p className="text-[1rem] text-gray-600 font-[500] mb-4">
        {step === 1 ? 'Enter Current PIN' : 'Enter Your New PIN'}
      </p>
      
      {/* Show back button on step 2 */}
      {step === 2 && (
        <button
          onClick={handleBackToStep1}
          className="text-[var(--primary-color)] text-sm font-medium mb-4 hover:underline"
        >
          ← Back to previous step
        </button>
      )}
      
      <Pin
        length={4}
        onChange={setPinInput}
        secure={true}
        value={pinInput}
        key={`step-${step}`} // remount Pin input on step change to clear visually
      />
      
      {message && (
        <p className="mt-4 font-[500] text-[.9rem] text-red-600">
          {message}
        </p>
      )}
      
      <div className="md:w-[30%] w-full">
        <Button
          label={step === 1 ? "Verify PIN" : "Continue"}
          image={<img src={isPinComplete ? active : disabled} alt="continue" />}
          onClick={handleContinue}
          buttonVariant={isPinComplete ? 'primary' : 'disabled'}
          className="mt-5 w-full"
          disabled={!isPinComplete}
        />
      </div>
    </div>
  );
}