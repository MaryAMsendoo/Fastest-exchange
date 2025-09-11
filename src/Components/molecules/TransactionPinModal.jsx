import React, { useState, useEffect, useRef } from 'react';
import Button from '../atoms/Button';
import ArrowUp from '../atoms/ArrowUp';
import Pin from './Pin';
import { useUser } from '../auth/UserContext';

export default function TransactionPinModal({ 
    title, 
    message, 
    onContinue, 
    onCancel,
    maxAttempts = 3,
    loading = false
}) {
    const [pinInput, setPinInput] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [attempts, setAttempts] = useState(0);
    const [isLocked, setIsLocked] = useState(false);
    const [lockTime, setLockTime] = useState(0);
    const pinRef = useRef(null);

    const { user } = useUser();
    const isPinComplete = pinInput.length === 4;

    // Focus pin input on mount
    useEffect(() => {
        if (pinRef.current) {
            pinRef.current.focus();
        }
    }, []);

    // Handle lock timer
    useEffect(() => {
        let timer;
        if (isLocked && lockTime > 0) {
            timer = setInterval(() => {
                setLockTime(prev => prev - 1);
            }, 1000);
        } else if (lockTime === 0 && isLocked) {
            setIsLocked(false);
            setAttempts(0);
            setErrorMessage('');
        }

        return () => clearInterval(timer);
    }, [isLocked, lockTime]);

    const handleContinue = () => {
        if (isLocked) {
            setErrorMessage(`Please wait ${lockTime} seconds before trying again`);
            return;
        }

        if (!user?.pin) {
            setErrorMessage('No PIN found. Please create a PIN first.');
            setPinInput("");
            return;
        }

        if (pinInput !== user.pin) {
            const newAttempts = attempts + 1;
            setAttempts(newAttempts);
            
            if (newAttempts >= maxAttempts) {
                setIsLocked(true);
                setLockTime(30); // 30 seconds lock
                setErrorMessage('Too many failed attempts. Please wait 30 seconds.');
            } else {
                setErrorMessage(`Incorrect PIN. ${maxAttempts - newAttempts} attempts remaining.`);
            }
            
            setPinInput("");
            return;
        }

        // Correct PIN
        onContinue(pinInput);
    };

    const handleCancel = () => {
        setPinInput("");
        setErrorMessage("");
        setAttempts(0);
        onCancel();
    };

    const formatTime = (seconds) => {
        return `${seconds} second${seconds !== 1 ? 's' : ''}`;
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 px-4 backdrop-blur-sm">
            <div className="bg-white w-full max-w-md p-6 rounded-2xl shadow-2xl space-y-6">
                {/* Header */}
                <div className="text-center">
                    <h1 className="text-xl font-bold text-[#002455] mb-2">
                        {title}
                    </h1>
                    <p className="text-gray-600 text-sm">
                        {message}
                    </p>
                </div>
                
                {/* PIN Input */}
                <div className='flex justify-center items-center'>
                    <Pin
                        ref={pinRef}
                        length={4}
                        secure={true}
                        value={pinInput}
                        onChange={setPinInput}
                        disabled={isLocked || loading}
                        autoFocus={true}
                    />
                </div>

                {/* Error Message */}
                {errorMessage && (
                    <div className='text-center'>
                        <p className='text-sm text-red-600 font-medium px-4 py-2 bg-red-50 rounded-lg'>
                            {errorMessage}
                            {isLocked && ` (${formatTime(lockTime)})`}
                        </p>
                    </div>
                )}

                {/* Attempts Counter */}
                {attempts > 0 && !isLocked && (
                    <p className='text-xs text-gray-500 text-center'>
                        Attempts: {attempts}/{maxAttempts}
                    </p>
                )}

                {/* Action Buttons */}
                <div className='flex gap-3'>
                    <Button 
                        label={loading ? 'Verifying...' : 'Continue'} 
                        image={!loading && <ArrowUp />}
                        onClick={handleContinue}
                        disabled={!isPinComplete || isLocked || loading}
                        loading={loading}
                        className="flex-1"
                    />
                    <Button 
                        label='Cancel' 
                        variant="secondary"
                        onClick={handleCancel}
                        disabled={loading}
                        className="flex-1"
                    />
                </div>

                {/* Security Notice */}
                <div className='text-xs text-gray-500 text-center pt-2 border-t border-gray-100'>
                    <p>Your PIN is never stored on our servers</p>
                </div>
            </div>
        </div>
    );
}