// ResetPassword.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, NavLink } from 'react-router-dom';
import { useUser } from '../Components/auth/UserContext';
import Button from '../Components/atoms/Button';
import mailbox from "../assets/mailsent.png";
import RegNavbar from '../Components/organisms/RegNavbar';
import RegFooter from '../Components/organisms/RegFooter';
import SignUpTitle from '../Components/atoms/SignUpTitle';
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
    requestPasswordResetOtp,
    verifyResetOtp,
  } = usePasswordReset();

  // Get email from user object or from saved reset data (when user is unauthenticated)
  const userEmail = user?.email || user?.complete_signup?.email;
  const resetData = getResetData();
  const emailFromReset = resetData.email;
  const effectiveEmail = userEmail || emailFromReset;

  // Request OTP when component mounts
  useEffect(() => {
    const initializeOtpRequest = async () => {
      // if we have an email stored from a forgot-password flow, we should not resend automatically
      // unless user is logged in. For logged-in users, request OTP here.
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
      } else if (!emailFromReset) {
        // No stored email — inform user they need to start from the forgot-password page
        setError('No email found. Please start the reset process from the Forgot Password page.');
      } else {
        // If emailFromReset exists (user clicked forgot and was redirected here), we assume the code was already sent
        setOtpSent(true);
      }
    };

    if (user) {
      initializeOtpRequest();
    } else {
      // If user is not logged in but we have an emailFromReset then allow proceed
      if (emailFromReset) {
        setOtpSent(true);
      } else {
        setError('User not loaded. Please wait...');
      }
    }
  }, [user, userEmail, emailFromReset, requestPasswordResetOtp, requestingOtp]);

  const handleOtpComplete = async (otp) => {
    if (!effectiveEmail) {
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
    
    if (!effectiveEmail) {
      setError('No email found. Please try again.');
      return;
    }

    setError('Resending OTP to your email...');
    const result = await requestPasswordResetOtp(effectiveEmail);
    
    if (result.success) {
      setError('');
      setOtpSent(true);
    } else {
      setError(result.error || 'Failed to resend OTP. Please try again.');
      setOtpSent(false);
    }
  };

  // removed: will get above

  const h1 = <><span>Reset <br /> Password</span> <br /> <span className='text-[var(--secondary-color)]'>for</span> your account</>

  return (
    <div className='relative pt-17'>
      <RegNavbar />
      <div className='grid md:grid-cols-2 gap-x-4'>
        <div className='md:block hidden'>
          <SignUpTitle h1={h1} />
        </div>
        <div className="flex justify-left py-[10%] md:py-[3.5%] px-[10%]">
          <div>
            <div className='w-[70px] py-3'>
              <img src={mailbox} alt="Mail sent" />
            </div>
      
      <h2 className='text-[var(--primary-color)] text-[1.7rem] font-[600]'>
        Check your <span className='text-[var(--secondary-color)]'>Mailbox</span>
      </h2>
      
      <p className='text-gray-600 text-[.8rem] mb-8'>
        {effectiveEmail ? (
          otpSent 
            ? `We've sent a one-time password to ${effectiveEmail}`
            : requestingOtp 
              ? `Sending OTP to ${effectiveEmail}...`
              : `Preparing to send OTP to ${userEmail}...`
        ) : (
          <>
            No email found. Please start the process on the <NavLink to="/forgot-password" className="text-[var(--secondary-color)]">Forgot Password</NavLink> page.
          </>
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
        disabled={requestingOtp || !otpSent || !effectiveEmail}
      />

      {error ? (
        <p className='text-red-600 text-[.8rem] font-[500] mb-4'>
          {error}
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
          disabled={requestingOtp || !effectiveEmail}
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
          {effectiveEmail && (
          <p className='mt-2 font-[500]'>
            Currently sending to: <span className='text-[var(--secondary-color)]'>{effectiveEmail}</span>
          </p>
        )}
      </div>
          </div>
        </div>
      </div>
      <RegFooter />
    </div>
  );
}