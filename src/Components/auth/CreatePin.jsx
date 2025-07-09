import React, { useState } from 'react';
import Pin from '../molecules/Pin';
import Button from '../atoms/Button';
import ArrowUp from '../atoms/ArrowUp';
import RegNavbar from '../organisms/RegNavbar';
import RegFooter from '../organisms/RegFooter';
import { useNavigate } from 'react-router-dom';
import SignUpTitle from '../atoms/SignUpTitle';
import { useUser } from './UserContext';
import usePost from '../../hooks/usePost';
import Loading from '../atoms/Loading';

function CreatePin() {
  const [step, setStep] = useState('create');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [pinKey, setPinKey] = useState('');
  const navigate = useNavigate();
  const { setUser } = useUser();

  const { mutate, loading } = usePost('/auth/create-pin');

  const handlePinChange = (value) => {
    if (step === 'create') {
      setPin(value);
    } else {
      setConfirmPin(value);
    }
    if (error) setError('');
  };

  const handleContinue = async () => {
    if (step === 'create') {
      setStep('confirm');
      setConfirmPin('');
      setPinKey(prev => prev + 1);
    } else {
      if (pin !== confirmPin) {
        setError('PINs do not match. Please try again.');
        setConfirmPin('');
        setPinKey(prev => prev + 1);
        return;
      }

      try {
        const payload = { pin, pin_confirm: confirmPin };

        const res = await mutate(payload, {
          headers: {
            Authorization: undefined // still no auth
          }
        });

        // If API returns user data, you can optionally store it
        if (res?.user) {
          setUser(res.user);
        }

        setSuccess(" PIN successfully created!");

        setTimeout(() => {
          navigate("/login");
        }, 2000);

      } catch (err) {
        setError(err.message || "Something went wrong");
      }
    }
  };

  const h1 = (
    <>
      <span>Send money <br /> instantly, and securely and hassle-free <br /> with</span>{' '}
      <span className='text-[var(--secondary-color)]'>Fastest</span>
    </>
  );

  return (
    <div className='relative pt-10'>
      <RegNavbar />
      <div className='grid md:grid-cols-2'>
        <div>
          <SignUpTitle h1={h1} />
        </div>

        <div className="flex flex-col justify-center py-[5%] px-[10%] h-[80vh]">
          <div className="w-80 mb-8">
            <h1 className="text-[2rem] font-[700] mb-2">
              {step === 'create' ? (
                <>Create <span className="text-[var(--secondary-color)]">PIN</span></>
              ) : (
                <>Re-enter <span className="text-[var(--secondary-color)]">PIN</span></>
              )}
            </h1>
            <p className="text-[#555D68] font-[400] text-[.8rem]">
              Enter a secure 4-digit code to always access the app
            </p>
          </div>

          <Pin
            key={`${step}-${pinKey}`}
            length={4}
            value={step === 'create' ? pin : confirmPin}
            onChange={handlePinChange}
          />

          {error && <div className="text-red-500 text-sm mt-4">{error}</div>}
          {success && <div className="text-green-600 text-sm mt-4">{success}</div>}

          {(step === 'create' && pin.length === 4) || (step === 'confirm' && confirmPin.length === 4) ? (
            <div className="mt-8 w-[180px]">
              <Button
                label={loading ? <Loading /> : "Continue"}
                onClick={handleContinue}
                disabled={loading}
                image={<ArrowUp />}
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
