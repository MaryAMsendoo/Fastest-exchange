// ResetPassword.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../Components/auth/UserContext';
import Button from '../Components/atoms/Button';
import mailbox from "../assets/mailsent.png";
import Pin from '../Components/molecules/Pin';
import usePasswordReset from '../hooks/usePasswordReset';

export default function ResetPassword() {
  const [otpInput, setOtpInput] = useState('');
  const [error, setError] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const { user } = useUser();
  const navigate = useNavigate();

  const {
    getResetData,
    requestingOtp,
    requestOtpError,
    requestPasswordResetOtp,
    verifyResetOtp,
  } = usePasswordReset();

  // Get email from user object
  const userEmail = user?.email || user?.complete_signup?.email;

  // Request OTP when component mounts
  useEffect(() => {
    const initializeOtpRequest = async () => {
      if (userEmail) {
        setError('Sending OTP to your email...');
        const result = await requestPasswordResetOtp(userEmail);
        
        if (result.success) {
          setError('');
          setOtpSent(true);
        } else {
          setError(result.error || 'Failed to send OTP. Please try again.');
          setOtpSent(false);
        }
      } else {
        setError('No email found in your account. Please check your profile or contact support.');
      }
    };

    if (user) {
      initializeOtpRequest();
    } else {
      setError('User not loaded. Please wait...');
    }
  }, [user, userEmail]);

  const handleOtpComplete = async (otp) => {
    if (!userEmail) {
      setError('No email found. Please try again.');
      return;
    }

    setError('');
    const result = await verifyResetOtp(otp);
    
    if (result.success) {
      navigate('create-new-password');
    } else {
      setError(result.error || 'Invalid OTP. Please try again.');
      setOtpInput('');
    }
  };

  const handleResendOTP = async () => {
    setError('');
    setOtpInput('');
    
    if (!userEmail) {
      setError('No email found. Please try again.');
      return;
    }

    setError('Resending OTP to your email...');
    const result = await requestPasswordResetOtp(userEmail);
    
    if (result.success) {
      setError('');
      setOtpSent(true);
    } else {
      setError(result.error || 'Failed to resend OTP. Please try again.');
      setOtpSent(false);
    }
  };

  const resetData = getResetData();

  return (
    <div className="flex flex-col py-6 px-2 md:items-start items-center">
      <div className='w-[70px] py-3'>
        <img src={mailbox} alt="Mail sent" />
      </div>
      
      <h2 className='text-[var(--primary-color)] text-[1.7rem] font-[600]'>
        Check your <span className='text-[var(--secondary-color)]'>Mailbox</span>
      </h2>
      
      <p className='text-gray-600 text-[.8rem] mb-8'>
        {userEmail ? (
          otpSent 
            ? `We've sent a one-time password to ${userEmail}`
            : requestingOtp 
              ? `Sending OTP to ${userEmail}...`
              : `Preparing to send OTP to ${userEmail}...`
        ) : (
          'Loading your email address...'
        )}
      </p>

      <h3 className="text-xl font-semibold mb-4">Input OTP</h3>
      
      <Pin
        length={6}
        value={otpInput}
        onChange={setOtpInput}
        onComplete={handleOtpComplete}
        secure={false}
        autoFocus={true}
        className="mb-4"
        disabled={requestingOtp || !otpSent || !userEmail}
      />

      {error || requestOtpError ? (
        <p className='text-red-600 text-[.8rem] font-[500] mb-4'>
          {error || requestOtpError}
        </p>
      ) : requestingOtp ? (
        <div className="flex items-center gap-2 mb-4">
          <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-blue-600 text-sm">Sending OTP...</span>
        </div>
      ) : null}

      <div className='mt-4 w-[220px]'>
        <Button
          label={requestingOtp ? 'Sending...' : 'Resend OTP'}
          buttonVariant='outlined'
          onClick={handleResendOTP}
          disabled={requestingOtp || !userEmail}
          className='w-auto'
        />
      </div>

      <div className='text-[.8rem] text-gray-600 mt-8'>
        <h5 className='text-[var(--primary-color)] text-[1rem] font-[600]'>
          Didn't get the email?
        </h5>
        <p>
          If you don't see an email from us within 5 minutes, one of these things could have happened.
        </p>
        <ul className='list-disc list-inside leading-[2]'>
          <li>The email might be in your spam folder.</li>
          <li>The email address may not be correct.</li>
          <li>We can't deliver the email to the address.</li>
        </ul>
        {userEmail && (
          <p className='mt-2 font-[500]'>
            Currently sending to: <span className='text-[var(--secondary-color)]'>{userEmail}</span>
          </p>
        )}
      </div>
    </div>
  );
}