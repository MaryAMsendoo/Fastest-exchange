import React, { useState, useEffect, useRef } from 'react';
import Button from '../atoms/Button';
import ArrowUp from '../atoms/ArrowUp';
import Pin from './Pin';

export default function TransactionPinModal({ 
    title, 
    message, 
    onContinue, 
    onCancel,
    loading = false
}) {
    const [pinInput, setPinInput] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const pinRef = useRef(null);
    const isPinComplete = pinInput.length === 4;
    const isContinueDisabled = loading || !isPinComplete;

    // Focus pin input on mount
    useEffect(() => {
        if (pinRef.current) {
            pinRef.current.focus();
        }
    }, []);

    const handleContinue = () => {
        if (!isPinComplete) {
            setErrorMessage('Please enter a 4-digit PIN');
            return;
        }

        // Clear any previous errors
        setErrorMessage('');
        
        // Just pass the PIN to parent component - backend will handle verification
        onContinue(pinInput);
    };

    const handleCancel = () => {
        setPinInput("");
        setErrorMessage("");
        onCancel();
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
                        disabled={loading}
                        autoFocus={true}
                    />
                </div>

                {/* Error Message */}
                {errorMessage && (
                    <div className='text-center'>
                        <p className='text-sm text-red-600 font-medium px-4 py-2 bg-red-50 rounded-lg'>
                            {errorMessage}
                        </p>
                    </div>
                )}

                {/* Action Buttons */}
                <div className='flex gap-3'>
                    <Button 
                        label={loading ? 'Verifying...' : 'Continue'} 
                        image={!isContinueDisabled && <ArrowUp />}
                        onClick={handleContinue}
                        disabled={isContinueDisabled}
                        buttonVariant={isContinueDisabled ? 'disabled' : 'primary'}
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
                    <p>Your PIN is securely verified by our system</p>
                </div>
            </div>
        </div>
    );
}