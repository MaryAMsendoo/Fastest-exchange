import React, { useState } from 'react';
import FormRow from '../molecules/FormRow';
import Button from '../atoms/Button';
import { useNavigate } from 'react-router-dom';
import usePost from '../../hooks/usePost';
import arrowrotate from '../../assets/arrowrotate.png';
import Loading from '../atoms/Loading';

export default function SignUpForm() {
  const [email, setEmail] = useState('');
  const [localError, setLocalError] = useState('');
  const navigate = useNavigate();

  const { mutate, loading, error } = usePost('/auth/signup'); // no auth required

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');

    if (!email.trim()) {
      setLocalError('Please enter your email.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setLocalError('Invalid email format.');
      return;
    }

    try {
      const result = await mutate({ email });
      console.log('Email check success:', result);
      
      // Optionally save email for next step
      localStorage.setItem('signup_email', email);

      // Go to confirm email screen
      navigate('/confirm-email');
    } catch (err) {
      console.error('Email check failed:', err.message || err);
      // `error` from usePost already handles message display
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className='flex flex-col justify-center h-[80vh] items-center'
    >
      <div className='flex gap-3 flex-col w-full max-w-md'>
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

        {/* API/server error */}
        {error && <p className='text-red-500 text-sm'>{error}</p>}
      </div>

      <div className='w-full mt-5 max-w-md'>
        <Button
          label={loading ? <Loading /> : 'Continue with Email'}
          image={<img src={arrowrotate} alt='Next' />}
          buttonVariant='primary'
          type='submit'
          className='w-full'
        />
      </div>
    </form>
  );
}
