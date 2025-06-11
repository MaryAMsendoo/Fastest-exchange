// ResetPassword.js - Updated with OTP verification
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../Components/auth/UserContext';
import Button from '../Components/atoms/Button';
import mailbox from "../assets/mailsent.png";
import Pin from '../Components/molecules/Pin';

export default function ResetPassword() {
  const [resetPassword, setResetPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useUser();
  const navigate = useNavigate();

  // Mock OTP for testing (in real app, this would come from backend)
  const MOCK_OTP = '123456';


  const handleOtpComplete = async (otp) => {
    setIsLoading(true);
    setError('');

    // Simulate API call delay
    setTimeout(() => {
      if (otp === MOCK_OTP) {
        console.log('OTP verified successfully');
        navigate('create-new-password');
      } else {
        setError('Invalid OTP. Please try again.');
        setResetPassword(''); // Clear the OTP input
      }
      setIsLoading(false);
    }, 1000);
  };

  const handleResendOTP = () => {
    setError('');
    setResetPassword('');
    // In real app, trigger resend OTP API call
    console.log('Resending OTP...');
    // Show success message
    alert('OTP has been resent to your email.');
  };

  return (
    <div className="flex flex-col p-6">
      <div className='w-[70px] py-3'>
        <img src={mailbox} alt="Mail sent" />
      </div>
      
      <h2 className='text-[var(--primary-color)] text-[1.7rem] font-[600]'>
        Check your <span className='text-[var(--secondary-color)]'>Mailbox</span>
      </h2>
      
      <p className='text-gray-600 text-[.8rem] mb-8'>
        We just emailed a one time password to {user?.email || 'your email'}
      </p>

      <h3 className="text-xl font-semibold mb-4">Input OTP</h3>
      
      <Pin
        length={6}
        value={resetPassword}
        onChange={setResetPassword}
        onComplete={handleOtpComplete}
        secure={false}
        autoFocus={true}
        className="mb-4"
        disabled={isLoading}
      />

      {error && (
        <p className='text-red-600 text-[.8rem] font-[500] mb-4'>{error}</p>
      )}

      {isLoading && (
        <p className='text-blue-600 text-[.8rem] font-[500] mb-4'>Verifying OTP...</p>
      )}

      <div className='mt-4 w-[220px]'>
        <Button
          label='Resend OTP'
          buttonVariant='outlined'
          onClick={handleResendOTP}
          disabled={isLoading}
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
          <li>The email might be in your spam folder. (if you use Gmail, please check your Promotions folder as well.)</li>
          <li>We can't deliver the email to the address (Usually because of corporate firewalls or filtering.)</li>
        </ul>
        <p className='mt-2 text-[var(--secondary-color)] font-[500]'>
          Test OTP: 123456 (for development)
        </p>
      </div>
    </div>
  );
}c