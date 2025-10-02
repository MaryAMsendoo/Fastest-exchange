// src/components/Receipt.js
import React from 'react';
import Label from '../atoms/Label';
import { SendIcon } from 'lucide-react';
import Button from '../atoms/Button';
import { useSwap } from '../../context/SwapContext'; 
import { useNavigate } from 'react-router-dom';

export default function Receipt() {
  const { conversion } = useSwap();
  const navigate = useNavigate();
  
  const handleEdit = () => {
    navigate(-1);
  }

  // Extract values from SwapContext with fallbacks
  const amountSending = conversion?.amountSent || 'N/A';
  const amountReceiving = conversion?.amountReceived || 'N/A';
  const sendingCurrency = conversion?.currencyFrom || '';
  const receivingCurrency = conversion?.currencyTo || '';
  const deliveryDetails = conversion?.deliveryDetails || {};

  return (
    <div className='bg-gray-100 p-4 mt-26 z-50 relative md:-top-30'>
      <div className='flex flex-col gap-y-2'>
        <h5 className='text-[var(--primary-color)] text-[.9rem] font-[600]'>Transaction Summary</h5>
        <p className='text-gray-500 text-[.8rem]'>Please confirm your order details</p>

        <div className='w-full bg-white flex justify-between gap-x-2 p-2'>
          <Label text='You are sending' />
          <SendIcon size={20} style={{ color: 'var(--secondary-color)' }} />
          <span>{amountSending} {sendingCurrency}</span>
        </div>

        <div className='w-full bg-white flex justify-between gap-x-2 p-2'>
          <Label text='They will Receive' />
          <SendIcon size={20} style={{ color: 'cyan' }} />
          <span>{amountReceiving} {receivingCurrency}</span>
        </div>

        <div className='flex flex-col gap-2'>
          <div>
            <Label text={`Agent:`} className='font-[600]' style={{ color: 'var(--primary-color)' }} />
            <span className='text-gray-500 text-[.8rem]'>Fastest By Gandaria</span>
          </div>

          <div>
            <Label text={`Receiver ${receivingCurrency} Account Name`} className='font-[600]' style={{ color: 'var(--primary-color)' }} />
            <span className='text-gray-500 text-[.8rem]'>{deliveryDetails.accountName || 'N/A'}</span>
          </div>
          <div>
            <Label text={`Receiver ${receivingCurrency} Account Number`} className='font-[600]' style={{ color: 'var(--primary-color)' }} />
            <span className='text-gray-500 text-[.8rem]'>{deliveryDetails.accountNumber || 'N/A'}</span>
          </div>
          <div>
            <Label text={`Receiver ${receivingCurrency} Bank`} className='font-[600]' style={{ color: 'var(--primary-color)' }} />
            <span className='text-gray-500 text-[.8rem]'>{deliveryDetails.bank || 'N/A'}</span>
          </div>
          <div>
            <Label text='Narration' className='font-[600]' style={{ color: 'var(--primary-color)' }} />
            <span className='text-gray-500 text-[.8rem]'>{deliveryDetails.narration || 'No narration'}</span>
          </div>

          <Button label='Edit Details' buttonVariant='secondary' onClick={handleEdit} />
        </div>
      </div>
    </div>
  );
}