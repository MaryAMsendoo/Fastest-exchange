import React, { useState } from 'react';
import FormRow from '../Components/molecules/FormRow';
import Button from '../Components/atoms/Button';
import ArrowUp from '../Components/atoms/ArrowUp';
import { useUser } from '../Components/auth/UserContext';
import { useNavigate } from 'react-router-dom';
import Modal from '../Components/atoms/Modal';
import useResetPin from '../hooks/useResetPin';

export default function EnterPassword() {
  const { user } = useUser();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false); 
  const navigate = useNavigate();

  const {
    verifyingPassword,
    updatingPin,
    passwordError,
    pinError,
    verifyUserPassword,
    resetPin
  } = useResetPin();

  const handleContinue = async () => {
    if (!password.trim()) {
      setError('Password is required');
      return;
    }

    setError('');

    try {
      // Step 1: Verify password
      const passwordResult = await verifyUserPassword(password);
      
      if (!passwordResult.success) {
        setError(passwordResult.error || 'Incorrect password.');
        return;
      }

      // Step 2: Get the new PIN and reset it
      const tempNewPin = localStorage.getItem('tempNewPin');
      
      if (!tempNewPin) {
        setError('PIN data missing. Please start over.');
        return;
      }

      // Reset PIN with verified password
      const resetResult = await resetPin(tempNewPin);
      
      if (resetResult.success) {
        // Clear all temporary data
        localStorage.removeItem('tempNewPin');
        setError('');
        setShowModal(true);
      } else {
        setError(resetResult.error || 'Failed to reset PIN');
      }
      
    } catch (error) {
      setError('An error occurred. Please try again.');
    }
  };

  const handleModalClose = () => {
    setShowModal(false);
    // Navigate back to settings after successful PIN reset
    navigate('/dashboard/settings');
  };

  const handleInputChange = (e) => {
    setPassword(e.target.value);
    // Clear error when user starts typing
    if (error) setError('');
  };

  return (
    <div>
      <h1 className='text-[#002455] md:text-[1.5rem] text-[1.3rem] font-[700]'>Enter Password</h1>
      <p className='text-[1rem] text-[var(--primary-color)] font-[500] mb-4'>
        Enter your login Password to confirm PIN change
      </p>

      <div className='w-sm'>
        <FormRow
          inputVariant="default"
          formVariant='standard'
          labelVariant='default'
          labelText='Password'
          inputProps={{
            type: 'password',
            placeholder: '***************',
            value: password,
            onChange: handleInputChange,
            disabled: verifyingPassword || updatingPin
          }}
        />
        
        {error && <p className='text-red-600 mt-2 text-sm'>{error}</p>}
        {passwordError && !error && <p className='text-red-600 mt-2 text-sm'>{passwordError}</p>}
        {pinError && !error && <p className='text-red-600 mt-2 text-sm'>{pinError}</p>}

        <Button
          label={updatingPin ? 'Resetting PIN...' : (verifyingPassword ? 'Verifying...' : 'Confirm PIN Change')}
          image={<ArrowUp />}
          className='w-sm mt-4'
          onClick={handleContinue}
          disabled={verifyingPassword || updatingPin || !password.trim()}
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