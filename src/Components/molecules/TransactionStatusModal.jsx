import React, { useState, useEffect } from 'react';
import avatar from "../../assets/avater.png";
import exchangeSymbol from "../../assets/exchangesymbol.png";
import { useSwap } from '../../Components/context/SwapContext'; // Use SwapContext instead

// Progress Bar Component (extracted for reusability)
const TransactionProgressBar = ({ currentStep = 1, steps = 3, stepLabels }) => {
    return (
        <div className="w-full max-w-sm mx-auto py-4">
            <div className="flex items-center justify-between relative mb-4">
                {/* Progress Line Background */}
                <div className="absolute top-1/2 left-0 w-full h-0.5 bg-gray-300 -translate-y-1/2 z-0"></div>

                {/* Active Progress Line */}
                <div
                    className="absolute top-1/2 left-0 h-0.5 bg-pink-500 -translate-y-1/2 z-0 transition-all duration-500"
                    style={{ width: `${((currentStep - 1) / (steps - 1)) * 100}%` }}
                ></div>

                {/* Step Circles */}
                {Array.from({ length: steps }, (_, index) => {
                    const stepNumber = index + 1;
                    const isActive = stepNumber <= currentStep;
                    const isCurrent = stepNumber === currentStep;

                    return (
                        <div key={stepNumber} className="relative z-10">
                            <div
                                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${
                                    isActive
                                        ? 'bg-pink-500 border-pink-500'
                                        : 'bg-white border-gray-300'
                                }`}
                            >
                                {isActive && stepNumber < currentStep && (
                                    <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                    </svg>
                                )}
                                {isCurrent && (
                                    <div className="w-2 h-2 bg-white rounded-full"></div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Step Labels */}
            <div className="flex justify-between text-xs mb-2">
                {stepLabels.map((label, index) => (
                    <span
                        key={index}
                        className={`text-center flex-1 ${index + 1 <= currentStep
                            ? 'text-[var(--primary-color)] font-medium'
                            : 'text-gray-400'
                            }`}
                        style={{ maxWidth: `${100 / steps}%` }}
                    >
                        {label}
                    </span>
                ))}
            </div>
            
            <div className="text-gray-500 text-[0.7rem] text-center">
                <span>Payment Received and Processing</span>
            </div>
        </div>
    );
};

export default function TransactionStatusModal({ 
    currentStep = 1, 
    onClose, 
    onShare,
    transactionId,
    autoCloseDelay = 5000 // Auto-close after success
}) {
    const { transaction, loading, error } = useSwap();
    const [estimatedCompletion, setEstimatedCompletion] = useState('');
    const [isSuccess, setIsSuccess] = useState(false);

    // Calculate estimated completion time
    useEffect(() => {
        const now = new Date();
        const completionTime = new Date(now.getTime() + 30 * 60000); // 30 minutes from now
        setEstimatedCompletion(completionTime.toLocaleString());
    }, []);

    // Auto-close on success after delay
    useEffect(() => {
        if (currentStep === 3 && !loading && !error) {
            setIsSuccess(true);
            const timer = setTimeout(() => {
                onClose();
            }, autoCloseDelay);
            
            return () => clearTimeout(timer);
        }
    }, [currentStep, loading, error, onClose, autoCloseDelay]);

    // Use transaction data from context instead of delivery context
    const amountSending = transaction?.amount_sent || 'N/A';
    const amountReceiving = transaction?.amount_received || 'N/A'; 
    const sendingCurrency = transaction?.currency_from || '';
    const receivingCurrency = transaction?.currency_to || '';

    const stepLabels = ['Processing', 'At Recipients Bank', 'Paid'];

    return (
        <div className='fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4'>
            <div className='bg-white p-6 rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto'>
                <div className='text-[var(--primary-color)] text-center'>
                    
                    {/* Header with status indicator */}
                    <div className='mb-4'>
                        <h2 className='text-xl font-semibold mb-2'>
                            {isSuccess ? 'Transaction Successful!' : 'Transaction is Processing'}
                        </h2>
                        {transactionId && (
                            <p className='text-sm text-gray-600'>
                                ID: {transactionId}
                            </p>
                        )}
                    </div>

                    {/* Error display */}
                    {error && (
                        <div className='bg-red-50 border border-red-200 rounded-lg p-3 mb-4'>
                            <p className='text-red-700 text-sm'>{error}</p>
                        </div>
                    )}

                    {/* Avatar */}
                    <div className='w-16 h-16 mx-auto mb-4'>
                        <img 
                            src={avatar} 
                            alt="Transaction status" 
                            className='w-full h-full object-cover rounded-full border-2 border-gray-200'
                        />
                    </div>

                    {/* Exchange Amount */}
                    <div className='flex items-center justify-center gap-4 border-b border-gray-200 pb-4 mb-6'>
                        <span className='text-lg font-semibold'>
                            {amountSending} {sendingCurrency}
                        </span>
                        <img 
                            src={exchangeSymbol} 
                            alt="exchange" 
                            className='w-12 h-10'
                        />
                        <span className='text-lg font-semibold'>
                            {amountReceiving} {receivingCurrency}
                        </span>
                    </div>

                    {/* Transfer Tracker Section */}
                    <div className='w-full'>
                        <h3 className='font-semibold mb-3 text-[var(--primary-color)]'>
                            Transfer Tracker
                        </h3>

                        {/* Time Info */}
                        <div className='text-center mb-6'>
                            <p className='text-gray-600 text-sm mb-2'>
                                Receiver should be credited by
                            </p>
                            <span className='bg-blue-50 px-3 py-1 rounded-lg text-sm font-medium text-blue-700'>
                                {estimatedCompletion}
                            </span>
                        </div>

                        {/* Progress Bar */}
                        <TransactionProgressBar 
                            currentStep={currentStep} 
                            steps={3}
                            stepLabels={stepLabels}
                        />

                        {/* Loading indicator */}
                        {loading && (
                            <div className='flex justify-center my-4'>
                                <div className='animate-spin rounded-full h-6 w-6 border-b-2 border-pink-500'></div>
                            </div>
                        )}

                        {/* Action Buttons */}
                        <div className='flex gap-3 mt-6'>
                            <button
                                onClick={onClose}
                                className='flex-1 bg-[var(--primary-color)] text-white py-3 rounded-lg font-medium hover:bg-opacity-90 transition-all duration-200'
                            >
                                {isSuccess ? 'Done' : 'Home'}
                            </button>
                            
                            {isSuccess && (
                                <button 
                                    onClick={onShare}
                                    className='w-12 h-12 bg-pink-500 text-white rounded-lg flex items-center justify-center hover:bg-pink-600 transition-colors'
                                    title="Share transaction"
                                >
                                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                        <path d="M15 8a3 3 0 10-2.977-2.63l-4.94 2.47a3 3 0 100 4.319l4.94 2.47a3 3 0 10.895-1.789l-4.94-2.47a3.027 3.027 0 000-.74l4.94-2.47C13.456 7.68 14.19 8 15 8z" />
                                    </svg>
                                </button>
                            )}
                        </div>

                        {/* Additional info for success */}
                        {isSuccess && (
                            <div className='mt-4 p-3 bg-green-50 rounded-lg'>
                                <p className='text-green-700 text-sm text-center'>
                                    ✅ Transaction completed successfully
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}