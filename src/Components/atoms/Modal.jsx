import React from 'react';
import Button from './Button';
import ArrowUp from './ArrowUp';
import successfulChecked from '../../assets/successfulChecked.png';

export default function Modal({ title, message, onContinue}) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#00000080] bg-opacity-50 px-4">
            <div className="bg-white md:w-full w-md md:max-w-md p-6 rounded-2xl shadow-2xl space-y-6">
                <div className="text-xl md:text-2xl font-bold leading-[1.5] text-[#002455]">
                    <div>
                        <img src={successfulChecked} alt="Successful" />
                    </div>
                    <h1>{title}</h1>
                    <h1 className="text-gray-600 font-[400] text-[.9rem]">{message}</h1>
                </div>

                <Button label='Continue' image={<ArrowUp/>} onClick={onContinue}/>
            </div>
        </div>
    );
}
