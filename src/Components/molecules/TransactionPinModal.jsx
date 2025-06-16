import React, { useState } from 'react';
import Button from '../atoms/Button';
import ArrowUp from '../atoms/ArrowUp';
import Pin from './Pin';
import { useUser } from '../auth/UserContext';

export default function TransactionPinModal({ title, message, onContinue, onCancel }) {
  const [pinInput, setPinInput] = useState('');
  const { user } = useUser(); // Removed setUser since we don't need it here
  const [msg, setMsg] = useState('');

  const isPinComplete = pinInput.length === 4;

  // Use context to access the saved PIN
  const handleContinue = () => {
    if (!user?.pin) {
      setMsg('No PIN found. Please create a PIN first.');
      setPinInput("");
      return;
    }

    if (pinInput !== user.pin) {
      setMsg('Incorrect PIN. Please try again.');
      setPinInput(""); // clear input
      return;
    }

    if (pinInput === user.pin) {
      onContinue(); // correct PIN — proceed
      // Don't call setUser here - no need to update user context
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#00000080] bg-opacity-50 px-4">
      <div className="bg-white md:w-full w-md md:max-w-md p-6 rounded-2xl shadow-2xl space-y-6">
        <div className="text-xl md:text-2xl font-bold leading-[1.5] text-[#002455]">
          <h1>{title}</h1>
          <p className="text-gray-600 font-[400] text-[.9rem]">{message}</p>
        </div>
        
        <div className='flex justify-center items-center'>
          <Pin
            length={4}
            secure={true}
            value={pinInput}
            onChange={setPinInput}
          />
        </div>

        {msg && (
          <p className='text-sm text-red-600 font-[400]'>{msg}</p>
        )}

        <div className='flex gap-2'>
          <Button 
            label='Continue' 
            image={<ArrowUp />} 
            onClick={handleContinue}
            disabled={!isPinComplete} // Disable button if PIN is not complete
          />
          <Button 
            label='Cancel' 
            style={{ backgroundColor: "red" }} 
            onClick={onCancel} 
          />
        </div>
      </div>
    </div>
  );
}