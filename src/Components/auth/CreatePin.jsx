import React, { useState, useEffect } from 'react';
import Pin from '../molecules/Pin';
import Button from '../atoms/Button';
import ArrowUp from '../atoms/ArrowUp';
import RegNavbar from '../organisms/RegNavbar';
import RegFooter from '../organisms/RegFooter';
import { useNavigate, useLocation } from 'react-router-dom';
import SignUpTitle from '../atoms/SignUpTitle';
import { useUser } from './UserContext';
import usePost from '../../hooks/usePost';
import { toastSuccess, toastError } from '../../services/toastService';
import Loader from '../atoms/Loader';

function CreatePin() {
  const [step, setStep] = useState('create');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [pinKey, setPinKey] = useState(0);
  const [isTokenValid, setIsTokenValid] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { user, setUser } = useUser();

  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const token = queryParams.get('token');

  const { mutate, loading: hookLoading } = usePost('/auth/create-pin', {
    showErrorToast: false,
    showSuccessToast: false,
  });

  // Combined loading state
  const loading = isSubmitting || hookLoading;

  // Validate token on component mount
  useEffect(() => {
    if (!token) {
      setError('Invalid or missing verification. Please check your verification link.');
      setIsTokenValid(false);

      // Redirect to signup after 3 seconds if token is missing
      const timer = setTimeout(() => {
        navigate('/');
      }, 3000);

      return () => clearTimeout(timer);
    } else {
      setIsTokenValid(true);
      setError('');
    }
  }, [token, navigate]);

  // Clear messages when component unmounts
  useEffect(() => {
    return () => {
      setError('');
      setSuccess('');
    };
  }, []);

  const handlePinChange = (value) => {
    if (step === 'create') {
      setPin(value);
    } else {
      setConfirmPin(value);
    }
    if (error) setError('');
    if (success) setSuccess('');
  };

  const handleContinue = async () => {
    if (!isTokenValid) {
      toastError('Invalid verification. Please request a new verification link.');
      return;
    }

    setIsSubmitting(true);
    setSuccess('');

    if (step === 'create') {
      if (pin.length !== 4) {
        setError('PIN must be exactly 4 digits');
        setIsSubmitting(false);
        return;
      }
      setError('');
      setStep('confirm');
      setConfirmPin('');
      setPinKey(prev => prev + 1);
      setIsSubmitting(false);
    } else {
      if (confirmPin.length !== 4) {
        setError('PIN must be exactly 4 digits');
        setIsSubmitting(false);
        return;
      }

      if (pin !== confirmPin) {
        setError('PINs do not match. Please try again.');
        setConfirmPin('');
        setPinKey(prev => prev + 1);
        setIsSubmitting(false);
        return;
      }

      try {
        const payload = {
          pin: pin,
          pin_confirm: confirmPin
        };
        const response = await mutate(payload);

        setUser(prevUser => ({
          ...(prevUser ?? {}),
          isPinSet: true,
          pin,
          id: response?.user?.id ?? prevUser?.id,
        }));

        setError('');
        setSuccess('PIN successfully created!');
        toastSuccess('PIN successfully created!');

        setTimeout(() => {
          navigate("/login");
        }, 2000);

      } catch (err) {
        console.error('PIN creation error:', err);

        let errorMsg = "Something went wrong";

        if (err.response?.data) {
          const errorData = err.response.data;

          if (errorData.pin) {
            errorMsg = Array.isArray(errorData.pin) ? errorData.pin[0] : errorData.pin;
          } else if (errorData.pin_confirm) {
            errorMsg = Array.isArray(errorData.pin_confirm) ? errorData.pin_confirm[0] : errorData.pin_confirm;
          } else if (errorData.non_field_errors) {
            errorMsg = Array.isArray(errorData.non_field_errors) ? errorData.non_field_errors[0] : errorData.non_field_errors;
          } else if (errorData.detail) {
            errorMsg = errorData.detail;
          } else if (errorData.message) {
            errorMsg = errorData.message;
          }
        } else if (err.message) {
          errorMsg = err.message;
        }

  setSuccess('');
  setError(errorMsg || "Some thing Went wrong, Try again.");
  toastError(errorMsg || "Some thing Went wrong, Try again.");
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const h1 = (
    <>
      <span>Send money instantly, and securely and hassle-free with</span>{' '}
      <span className='text-[var(--secondary-color)]'>Fastest</span>
    </>
  );

  return (
    <div className='relative pt-10'>
      <RegNavbar />
      
      {/* Loading overlay - same as other components */}
      {loading && <Loader />}
      
      <div className='grid md:grid-cols-2'>
        <div className='md:block hidden'>
          <SignUpTitle h1={h1} />
        </div>

        <div className="flex flex-col justify-center py-[5%] px-[10%] h-[80vh]">
          <div className="w-80 mb-8">
            <h1 className="text-[2rem] font-[700] mb-2">
              {step === 'create' ? (
                <>Create <span className="text-[var(--secondary-color)]">PIN</span></>
              ) : (
                <>Confirm <span className="text-[var(--secondary-color)]">PIN</span></>
              )}
            </h1>
            <p className="text-[#555D68] font-[400] text-[1.2rem]">
              Enter a secure 4-digit code to always access the app
            </p>
          </div>

          <Pin
            key={`${step}-${pinKey}`}
            length={4}
            value={step === 'create' ? pin : confirmPin}
            onChange={handlePinChange}
            disabled={loading || !isTokenValid}
          />

          {error && <div className="text-red-500 text-sm mt-4">{error}</div>}
          {success && <div className="text-green-600 text-sm mt-4">{success}</div>}

          {(step === 'create' && pin.length === 4) || (step === 'confirm' && confirmPin.length === 4) ? (
            <div className="mt-8 w-[180px]">
              <Button
                label={loading ? <Loader /> : "Continue"}
                buttonVariant="primary"
                onClick={handleContinue}
                disabled={loading || !isTokenValid}
                image={!loading && <ArrowUp />}
                type="button"
              />
            </div>
          ) : null}
        </div>
      </div>
      <RegFooter />
    </div>
  );
}

export default CreatePin;