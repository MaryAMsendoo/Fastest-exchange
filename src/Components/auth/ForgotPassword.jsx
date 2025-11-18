import React, { useState } from 'react';
import { useNavigate, NavLink } from 'react-router-dom';
import FormRow from '../molecules/FormRow';
import Button from '../atoms/Button';
import RegNavbar from '../organisms/RegNavbar';
import RegFooter from '../organisms/RegFooter';
import SignUpTitle from '../atoms/SignUpTitle';
import mailsent from '../../assets/mailsent.png';
import usePasswordReset from '../../hooks/usePasswordReset';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const { requestPasswordResetOtp, requestingOtp } = usePasswordReset();

  const validateEmail = (value) => {
    // basic email validation
    return /^\S+@\S+\.\S+$/.test(value);
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    setError('');

    if (!validateEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    setSuccess('');

    const result = await requestPasswordResetOtp(email);
    if (result.success) {
      setSuccess('A one-time password has been sent to your email.');
      // Navigate to OTP page so user can input code and create a new password
      navigate('/reset-password');
    } else {
      setError(result.error || 'Could not request password reset. Please try again.');
    }
  };

  const h1 = <><span>Reset <br /> Password</span> <br /> <span className='text-[var(--secondary-color)]'>for</span> your account</>

  return (
    <div className='relative pt-17'>
      <RegNavbar />
      <div className='grid md:grid-cols-2 gap-x-4'>
        <div className='md:block hidden'>
          <SignUpTitle h1={h1} />
        </div>
        <div className='flex justify-left py-[10%] md:py-[3.5%] px-[10%]'>
          <div>
            <div className='w-[70px] py-4'>
              <img src={mailsent} alt="Mail sent" className='w-[70px]' />
            </div>

            <div className='text-[#515151] md:text-[.75rem] text-[1rem]'>
              <h3 className='text-[1.7rem] font-[600] leading-[1.3]'>Forgot <br /> <span className='text-[var(--secondary-color)]'>Password</span></h3>
              <p className='leading-[1.3] pt-2 font-[500]'>Enter the email associated with your account and we'll send a verification code so you can reset your password.</p>

              <form onSubmit={handleSubmit} className='flex flex-col gap-6 mt-4 w-sm'>
        <FormRow
          inputVariant='underline'
          formVariant='floating'
          labelVariant='default'
          labelText='Email'
          inputProps={{
            type: 'email',
            placeholder: 'Enter your email',
            value: email,
            onChange: (e) => setEmail(e.target.value),
            required: true,
            disabled: requestingOtp
          }}
        />

          {error && <p className='text-red-600 text-[.8rem] font-[500]'> {error} </p>}
          {success && <p className='text-green-600 text-[.8rem] font-[500]'> {success} </p>}

        <div className='w-[230px]'>
          <Button
            label={requestingOtp ? 'Sending...' : 'Send Code'}
            buttonVariant={validateEmail(email) && !requestingOtp ? 'primary' : 'disabled'}
            type='submit'
            disabled={!validateEmail(email) || requestingOtp}
          />
        </div>
              </form>

              <div className='mt-6'>
                <p className='text-[.9rem]'>Remembered your password? <NavLink to='/login' className='text-[var(--secondary-color)]'>Back to login</NavLink></p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <RegFooter />
    </div>
  )
}
