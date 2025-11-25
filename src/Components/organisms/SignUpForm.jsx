import React, { useState, useEffect } from 'react';
import FormRow from '../molecules/FormRow';
import Button from '../atoms/Button';
import { NavLink, useNavigate } from 'react-router-dom';
import usePost from '../../hooks/usePost';
import arrowrotate from '../../assets/arrowrotate.png';
import { toastError, toastSuccess } from '../../services/toastService';
import Loader from '../atoms/Loader';
import disabledArrow from '../../assets/disabledarrow.png';
import TurnstileWidget from '../organisms/TurnstileWidget';

export default function SignUpForm() {
  const [email, setEmail] = useState('');
  const [localError, setLocalError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [captchaError, setCaptchaError] = useState("");
  const [shouldExecuteCaptcha, setShouldExecuteCaptcha] = useState(false);
  const navigate = useNavigate();

  const { mutate, loading: hookLoading, error } = usePost('/auth/signup');

  const loading = isSubmitting || hookLoading;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const isFormValid = email.trim() && emailRegex.test(email) && turnstileToken;

  // Execute CAPTCHA when email becomes valid
  useEffect(() => {
    if (email.trim() && emailRegex.test(email)) {
      setShouldExecuteCaptcha(true);
    }
  }, [email, emailRegex]);

  const handleTurnstileVerify = (token) => {
    setTurnstileToken(token);
    setCaptchaError("");
  };

  const handleTurnstileError = (error) => {
    setCaptchaError("Security verification failed. Please refresh the page and try again.");
    setTurnstileToken("");
    setShouldExecuteCaptcha(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    setCaptchaError('');
    setIsSubmitting(true);

    if (!email.trim()) {
      setLocalError('Please enter your email.');
      setIsSubmitting(false);
      return;
    }

    if (!emailRegex.test(email)) {
      setLocalError('Invalid email format.');
      setIsSubmitting(false);
      return;
    }

    if (!turnstileToken) {
      setCaptchaError("Security verification in progress...");
      setIsSubmitting(false);
      return;
    }

    try {
      const result = await mutate({ 
        email,
        cf_turnstile_response: turnstileToken
      });
      
      localStorage.setItem('signup_email', email);
      toastSuccess('Verification sent Successfully!');
      navigate('/confirm-email', { state: { email } });
    } catch (err) {
      if (err.response?.data?.cf_turnstile_response) {
        setCaptchaError("Security verification failed. Please refresh and try again.");
        setTurnstileToken("");
        setShouldExecuteCaptcha(false);
      }
      
      let errorMsg = "Signup failed";
      if (err.response?.data) {
        const errorData = err.response.data;
        if (errorData.detail) errorMsg = errorData.detail;
        else if (errorData.email) 
          errorMsg = Array.isArray(errorData.email) ? errorData.email[0] : errorData.email;
        else if (errorData.message) errorMsg = errorData.message;
      } else if (err.message) {
        errorMsg = err.message;
      }
      setLocalError(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className='flex flex-col justify-center w-full px-[10%] h-[80vh] items-center relative'
    >
      {loading && <Loader />}
      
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

        {/* Invisible Cloudflare Turnstile Widget */}
        <TurnstileWidget
          siteKey="0x4AAAAAACC2qr1ledE-uCc9eh2EqzH310A"
          onVerify={handleTurnstileVerify}
          onError={handleTurnstileError}
          theme="light"
          shouldExecute={shouldExecuteCaptcha}
        />

        {captchaError && (
          <p className="text-red-500 text-sm">{captchaError}</p>
        )}
        {localError && <p className='text-red-500 text-sm'>{localError}</p>}
        {error && <p className='text-red-500 text-sm'>{error}</p>}
      </div>

      <div className='w-full mt-6 flex flex-col gap-3'>
        <Button
          label={loading ? (
            <div className="flex items-center justify-center gap-2">
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Processing...
            </div>
          ) : 'Continue with Email'}
          image={
            loading || !isFormValid 
              ? <img src={disabledArrow} alt="arrow" className="w-6 h-6" />
              : <img src={arrowrotate} alt="Next" />
          }
          buttonVariant={
            loading || !isFormValid 
              ? "disabled" 
              : "primary"
          }
          type='submit'
          className="w-full transition-all duration-200"
          disabled={loading || !isFormValid}
        />

        <p className='text-[1.1rem] text-center'>
          Already have account? <NavLink 
            to='/' 
            className='text-[var(--secondary-color)] hover:text-[var(--primary-color)] transition-colors duration-200'
          >
            Login
          </NavLink>
        </p>
      </div>
    </form>
  );
}