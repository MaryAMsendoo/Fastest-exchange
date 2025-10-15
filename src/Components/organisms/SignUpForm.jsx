// src/components/SignUpForm.js
import React, { useState } from 'react';
import FormRow from '../molecules/FormRow';
import Button from '../atoms/Button';
import { NavLink, useNavigate } from 'react-router-dom';
import usePost from '../../hooks/usePost';
import arrowrotate from '../../assets/arrowrotate.png';
import Loading from '../atoms/Loading';
import { toastError, toastSuccess } from '../../services/toastService';

export default function SignUpForm() {
  const [email, setEmail] = useState('');
  const [localError, setLocalError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const { mutate, loading: hookLoading, error } = usePost('/auth/signup');

  // Combined loading state
  const loading = isSubmitting || hookLoading;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    setIsSubmitting(true);

    if (!email.trim()) {
      setLocalError('Please enter your email.');
      setIsSubmitting(false);
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setLocalError('Invalid email format.');
      setIsSubmitting(false);
      return;
    }

    try {
      const result = await mutate({ email });
      console.log('Verification email sent:', result);

      localStorage.setItem('signup_email', email);
      toastSuccess('Verification sent Successfully!');
      navigate('/confirm-email', { state: { email } });
    } catch (err) {
      toastError(err.message || "Email Verification failed");
      console.error('Email verification failed:', err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className='flex flex-col justify-center w-full px-[10%] h-[80vh] items-center relative'
    >
      {/* Loading overlay */}
      {loading && <Loading />}
      
      <div className='flex gap-3 flex-col w-full'>
        <div className='text-center flex flex-col gap-2'>
          <h2 className='text-[var(--primary-color)] font-[700] text-[2rem] md:text-[2.2rem]'>
            Sign <span className='text-[var(--secondary-color)]'>Up</span>
          </h2>
          <p className='font-[500] text-[#515151] text-[1.2rem]'>
            Enter your email to get started
          </p>
        </div>

        <div className='w-full'>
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
            disabled={loading}
          />
        </div>

        {localError && <p className='text-red-500 text-sm'>{localError}</p>}
        {error && <p className='text-red-500 text-sm'>{error}</p>}
      </div>

      <div className='w-full mt-6 flex flex-col gap-3'>
        <Button
          label={loading ? <Loading /> : 'Continue with Email'}
          image={!loading && <img src={arrowrotate} alt='Next' />}
          buttonVariant='primary'
          type='submit'
          className='w-full'
          disabled={loading}
        />

        <p className='text-[1.1rem]'>Already have account? <NavLink to='/login' className='text-[var(--secondary-color)]'>Login</NavLink> </p>
      </div>
    </form>
  );
}