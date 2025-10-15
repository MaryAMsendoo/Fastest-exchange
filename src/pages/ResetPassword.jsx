// ResetPassword.js - Updated with proper backend integration
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../Components/auth/UserContext';
import Button from '../Components/atoms/Button';
import mailbox from "../assets/mailsent.png";
import Pin from '../Components/molecules/Pin';
import usePasswordReset from '../hooks/usePasswordReset';

export default function ResetPassword() {
  const [otpInput, setOtpInput] = useState('');
  const [error, setError] = useState('');
  const { user } = useUser();
  const navigate = useNavigate();

  const {
    requestingOtp,
    verifyingOtp,
    requestOtpError,
    verifyOtpError,
    requestPasswordResetOtp,
    verifyResetOtp,
    goToNextStep
  } = usePasswordReset();

  // Request OTP when component mounts
  React.useEffect(() => {
    handleRequestOTP();
  }, []);

  const handleRequestOTP = async () => {
    if (!user?.email) {
      setError('No email found. Please try again.');
      return;
    }

    setError('');
    const result = await requestPasswordResetOtp(user.email);
    
    if (!result.success) {
      setError(result.error || 'Failed to send OTP. Please try again.');
    }
  };

  const handleOtpComplete = async (otp) => {
    if (!user?.email) {
      setError('No email found. Please try again.');
      return;
    }

    setError('');
    const result = await verifyResetOtp(otp);
    
    if (result.success) {
      console.log('OTP verified successfully');
      navigate('create-new-password');
    } else {
      setError(result.error || 'Invalid OTP. Please try again.');
      setOtpInput(''); // Clear the OTP input
    }
  };

  const handleResendOTP = async () => {
    setError('');
    setOtpInput('');
    
    const result = await handleRequestOTP();
    if (result?.success) {
      // Show success message (you could use a toast notification here)
      console.log('OTP has been resent to your email.');
    }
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
        value={otpInput}
        onChange={setOtpInput}
        onComplete={handleOtpComplete}
        secure={false}
        autoFocus={true}
        className="mb-4"
        disabled={verifyingOtp || requestingOtp}
      />

      {error && (
        <p className='text-red-600 text-[.8rem] font-[500] mb-4'>{error}</p>
      )}

      {requestOtpError && !error && (
        <p className='text-red-600 text-[.8rem] font-[500] mb-4'>{requestOtpError}</p>
      )}

      {verifyOtpError && !error && (
        <p className='text-red-600 text-[.8rem] font-[500] mb-4'>{verifyOtpError}</p>
      )}

      {verifyingOtp && (
        <p className='text-blue-600 text-[.8rem] font-[500] mb-4'>Verifying OTP...</p>
      )}

      <div className='mt-4 w-[220px]'>
        <Button
          label={requestingOtp ? 'Sending...' : 'Resend OTP'}
          buttonVariant='outlined'
          onClick={handleResendOTP}
          disabled={requestingOtp || verifyingOtp}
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
      </div>
    </div>
  );
}