import React from 'react';
import close from "../../assets/closesymbol.png";
import usdIcon from "../../assets/USD.png";
import ugx from '../../assets/ugx.png';

export default function ExchangeRateModal({ heading, closeModal, selectedRate }) {
    const handleBackdropClick = (e) => {
        // Only close if clicked on backdrop, not on modal content
        if (e.target === e.currentTarget) {
            closeModal();
        }
    };

    return (
        <div 
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#00000080] bg-opacity-50 px-4"
            onClick={handleBackdropClick}
        >
            <div className="bg-white relative md:w-full w-md md:max-w-md p-6 rounded-2xl shadow-2xl space-y-6">
                <img 
                    src={close} 
                    alt="close" 
                    className='scale-[.5] absolute right-0 top-0 cursor-pointer' 
                    onClick={closeModal}
                />
                <div className="text-center flex flex-col items-center justify-center leading-[1.5] pt-8 text-[var(--primary-color)]">
                    <h2 className="text-xl md:text-2xl font-bold leading-[1.5] text-[#002455]">{heading}</h2>
                    <div className='flex gap-4 text-[1rem] pt-3 text-[#555D68]'>
                        <div className='flex gap-2 items-center'>
                            <img src={usdIcon} alt="usa" />
                            <p>{selectedRate?.from || 'USD'}</p>
                        </div>
                        <p>&#x2192;</p>
                        <div className='flex gap-2 items-center'>
                            <p>{selectedRate?.to || 'UGX'}</p>
                            <img src={ugx} alt="ugx" />
                        </div>
                    </div>
                </div>

                <div className='flex gap-2 text-gray-600 font-[400] p-8 flex-col text-[.9rem] bg-gray-100'>
                    <p className='flex justify-between px-2'>
                        <span>Rate</span> 
                        <span>{selectedRate?.rate || '0.00'}</span>
                    </p>
                    <p className='flex justify-between px-2'>
                        <span>Low Rate</span> 
                        <span>{selectedRate?.lowRate || '0.00'}</span>
                    </p>
                    <p className='flex justify-between px-2'>
                        <span>Minimum Amount</span> 
                        <span>{selectedRate?.minAmount || '0.00'}</span>
                    </p>
                </div>
            </div>
        </div>
    );
}