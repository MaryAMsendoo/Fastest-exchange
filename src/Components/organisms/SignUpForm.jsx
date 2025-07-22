import React, { useState } from 'react';
import FormRow from '../molecules/FormRow';
import Button from '../atoms/Button';
import { useNavigate } from 'react-router-dom';
import usePost from '../../hooks/usePost'; // adjust path if needed
import arrowrotate from "../../assets/arrowrotate.png";

export default function SignUpForm() {
  const [email, setEmail] = useState('');
  const [localError, setLocalError] = useState('');
  const navigate = useNavigate();

  const { mutate, loading, error, response } = usePost('/auth/verify-email/');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');

    if (!email.trim()) {
      setLocalError('Please enter your email.');
      return;
    }

    try {
      const result = await mutate({ email }); // Call API
      console.log('Email check result:', result); // ✅ Log response for now
      navigate('/comfirm-email'); // Continue if successful
    } catch (err) {
      // Optional: You can leave this out if you rely on `error` state only
     console.error('Check email failed:', err.response);;
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className='flex flex-col justify-center h-[80vh] items-center px-[10%]'
    >
      <div className='flex gap-3 flex-col'>
        <div className='text-center flex flex-col gap-2'>
          <h2 className='text-[var(--primary-color)] font-[700] text-[1.6rem]'>
            Sign <span className='text-[var(--secondary-color)]'>Up</span>
          </h2>
          <button
            type='button'
            className='font-[500] text-[#515151] text-[.9rem] cursor-pointer'
          >
            Enter your Email
          </button>
        </div>

        <FormRow
          labelText='Email'
          id='email'
          type='email'
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          inputVariant='underline'
          labelVariant='default'
          formVariant='floating'
          required
        />

        {/* Local validation error */}
        {localError && <p className='text-red-500 text-sm'>{localError}</p>}

        {/* Server error from API */}
        {error && <p className='text-red-500 text-sm'>{error}</p>}
      </div>

      <div className='w-full mt-5'>
        <Button
          label={loading ? 'Checking...' : 'Continue with Email'}
          image={<img src={arrowrotate} alt='Next' />}
          buttonVariant='primary'
          type='submit'
          className='w-full'
        />
      </div>
    </form>
  );
}
