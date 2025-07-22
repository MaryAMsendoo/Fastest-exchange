import React, { useState } from 'react';
import FormRow from '../Components/molecules/FormRow';
import Button from '../Components/atoms/Button';
import ArrowUp from '../Components/atoms/ArrowUp';
import { useUser } from '../Components/auth/UserContext';
import { useNavigate } from 'react-router-dom';
import Modal from '../Components/atoms/Modal';

export default function EnterPassword() {
  const { user, setUser } = useUser();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false); // Add state for modal
  const navigate = useNavigate();

  const handleContinue = () => {
    if (password === user?.password) {
      // Password correct, apply the tempPin
      const updatedUser = { ...user, tempPin: user.tempPin };
      delete updatedUser.tempPin; // clean up tempPin

      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));

      // Clear error and show modal
      setError('');
      setShowModal(true);

    } else {
      setError('Incorrect password.');
      setShowModal(false); // Hide modal if password is wrong
    }
  };

  const handleModalClose = () => {
    setShowModal(false);
    navigate('/dashboard/settings'); // Navigate when modal is closed
  };

  return (
    <div>
      <h1 className='text-[#002455] md:text-[1.5rem] text-[1.3rem] font-[700]'>Enter Password</h1>
      <p className='text-[1rem] text-[var(--primary-color)] font-[500] mb-4'>
        Enter your login Password to validate change
      </p>

      <div className='w-sm'>
        <FormRow
          formVariant='standard'
          labelText='Password'
          type='password'
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder='***************'
        />
        {error && <p className='text-red-600 mt-2'>{error}</p>}

        <Button
          label='Continue'
          image={<ArrowUp />}
          className='w-sm mt-4'
          onClick={handleContinue}
        />
      </div>
      
      {/* Conditionally render modal only when showModal is true */}
      {showModal && (
        <Modal 
          title='PIN Change Successful!' 
          message='Kindly use this PIN for subsequent transaction validation'
          onContinue={handleModalClose} // Add onClose handler if your Modal supports it
        />
      )}
    </div>
  );
}