import React from 'react'
import avater from "../../assets/avater.png";
import exchangeSymbol from "../../assets/exchangesymbol.png";
import { useDeliveryContext } from '../auth/DeliveryContext';

// Progress Bar Component
const TransactionProgressBar = ({ currentStep = 1, steps = 3 }) => {
    const stepLabels = ['Processing', 'At Recipients Bank', 'Paid'];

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
                            {/* circle style logic */}
                            <div
                                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${isActive
                                    ? 'bg-pink-500 border-pink-500' // Pink if active
                                    : 'bg-white border-gray-300' // Gray if not active
                                    }`}
                            >

                                {isActive && stepNumber < currentStep && (
                                     // Show checkmark for completed steps
                                    <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                    </svg>
                                )}
                                {isCurrent && (
                                     // Show white dot for current step
                                    <div className="w-2 h-2 bg-white rounded-full"></div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Step Labels */}
            <div className="flex gap-6 w-full justify-between text-xs">
                {stepLabels.map((label, index) => (
                    <span
                        key={index}
                        className={`text-center flex- ${index + 1 <= currentStep
                            ? 'text-[var(--primary-color)] font-medium'
                            : 'text-gray-200'
                            }`}
                    >
                        {label}
                    </span>
                ))}
            </div>
            <div className={`text-gray-300 font-[400] text-[.7rem] flex flex-col`}><span>Payment Recieve</span> <span>and Processing</span></div>
        </div>
    );
};

export default function TransactionStatusModal({ currentStep = 1, onClose, onShare }) {
    const {formData} = useDeliveryContext();

    const amountSending = formData.swap?.amountSending || 'N/A';
    const amountReceiving = formData.swap?.amountReceiving || 'N/A'; 
    const sendingCurrency = formData.swap?.sendingCurrency || '';
    const receivingCurrency = formData.swap?.receivingCurrency || '';
    return (
        <div className='fixed inset-1 bg-black/30 backdrop-blur-[1px] flex items-center justify-center z-50
'>
            <div className='bg-white p-6 rounded-lg shadow-lg w-full max-w-md mx-4'>
                <div className='flex text-[var(--primary-color)] text-[.9rem] font-[600] flex-col justify-center items-center'>

                    {/* Header */}
                    <p className='mb-4 text-center'>Transaction is Processing</p>
                    

                    {/* Avatar */}
                    <div className='md:w-[70px] w-[50px] mb-4'>
                        <img src={avater} alt="profile picture" className='w-full h-full object-cover rounded-full' />
                    </div>

                    {/* Exchange Amount */}
                    <div className='flex items-center w-full justify-center border-gray-200 gap-4 border-b pb-4 mb-6'>
                        <span className='text-lg font-semibold'>{amountSending} {sendingCurrency}</span>
                        <img src={exchangeSymbol} alt="exchange" className='w-[50px] h-[40px]' />
                        <span className='text-lg font-semibold'>{amountReceiving} {receivingCurrency}</span>
                    </div>

                    {/* Transfer Tracker Section */}
                    <div className='w-full'>
                        <p className='text-center font-semibold mb-3 text-[var(--primary-color)]'>Transfer Tracker</p>

                        {/* Time Info */}
                        <div className='text-center mb-6'>
                            <span className='text-[#70798D] font-[500] text-sm'>Receiver should be credited by </span>
                            <span className='bg-[#E7EBFF] px-2 py-1 rounded-lg text-sm font-medium text-[var(--primary-color)]'>
                                1:30pm GMT, July 27
                            </span>
                        </div>

                        {/* Progress Bar */}
                        <TransactionProgressBar currentStep={currentStep} />

                        {/* Action Buttons */}
                        <div className='flex gap-3 mt-6'>
                            <button
                                onClick={onClose}
                                className='flex-1 bg-[var(--primary-color)] cursor-pointer text-[#2AD5FF] py-3 rounded-lg font-medium hover:opacity-90 transition-opacity'
                            >
                                Home
                            </button>
                            <button onClick={onShare} className='w-12 h-12 bg-pink-500 text-white rounded-lg flex items-center justify-center hover:bg-pink-600 transition-colors'>
                                <svg className="w-6 h-5" fill="currentColor" viewBox="0 0 20 20">
                                    <path d="M15 8a3 3 0 10-2.977-2.63l-4.94 2.47a3 3 0 100 4.319l4.94 2.47a3 3 0 10.895-1.789l-4.94-2.47a3.027 3.027 0 000-.74l4.94-2.47C13.456 7.68 14.19 8 15 8z" />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}