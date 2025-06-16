import React, { useState } from 'react';
import Pin from '../molecules/Pin';
import Button from '../atoms/Button';
import ArrowUp from '../atoms/ArrowUp';
import RegNavbar from '../organisms/RegNavbar';
import RegFooter from '../organisms/RegFooter';
import { useNavigate } from 'react-router-dom';
import SignUpTitle from '../atoms/SignUpTitle';
import { useUser } from './UserContext';
import mockUser from '../MockUser';

function CreatePin() {
    const [step, setStep] = useState('create'); // 'create' or 'confirm'
    const [pin, setPin] = useState('');
    const [confirmPin, setConfirmPin] = useState('');
    const [error, setError] = useState('');
    const [pinKey, setPinKey] = useState('');
    const Navigate = useNavigate();
    const {setUser} = useUser();

    const handlePinChange = (value) => {
        if (step === 'create') {
            setPin(value);
        } else {
            setConfirmPin(value);
        }
        // Clear any error when user starts typing
        if (error) setError('');
    };

    const handleContinue = () => {
        if (step === 'create') {
            setStep('confirm');
            setConfirmPin('');
            setPinKey(prev => prev + 1); // Force remount when switching step
        } else {
            if (pin === confirmPin) {
                console.log('PIN successfully created:', pin);
                mockUser.pin = pin,
                    console.log(pin);
                    setUser(mockUser); // Update user context with new PIN
                localStorage.setItem('user', JSON.stringify(mockUser)); // Save to localStorage
                Navigate("/login"); // Navigate to login page
                // Navigate or save PIN
            } else {
                setError('PINs do not match. Please try again.');
                setConfirmPin('');
                setPinKey(prev => prev + 1); // Force remount after mismatch
            }
        }
    };

    // the left side heading
    const h1 = <><span>Send money <br /> instantly, and securely and hassle-free <br /> with</span> <span className='text-[var(--secondary-color)]'>Fastest</span></>

    return (
        <div className='relative pt-10'>
            <RegNavbar />
            <div className='grid md:grid-cols-2'>
                <div>
                    {/* the left side heading component */}
                    <SignUpTitle h1={h1} />
                </div>

                {/* Right side with PIN input */}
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

                    {/* PIN Input component */}
                    <Pin
                        key={`{step}-${pinKey}`}// This forces a reset when step changes
                        length={4}
                        value={step === 'create' ? pin : confirmPin}
                        onChange={handlePinChange}
                    />

                    {/* Error message */}
                    {error && (
                        <div className="text-red-500 text-sm mt-4">
                            {error}
                        </div>
                    )}

                    {/* Show button only when PIN is complete */}
                    {(step === 'create' && pin.length === 4) || (step === 'confirm' && confirmPin.length === 4) ? (
                        <div className="mt-8 w-[30%]">
                            <Button
                                label="Continue"
                                onClick={handleContinue}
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
