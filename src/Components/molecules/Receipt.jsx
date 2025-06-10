import React from 'react';
import Label from '../atoms/Label';
import { SendIcon } from 'lucide-react';
import Button from '../atoms/Button';
import { useDeliveryContext } from '../auth/DeliveryContext';
import { useNavigate } from 'react-router-dom';

export default function Receipt({ value1, value2, value3, value4, label1, label2, label3, label4='Narration', }) {
  const { formData } = useDeliveryContext();
  const navigate = useNavigate();
  const handleEdit = () => {
    navigate(-1);
  }

  // Extract nested values safely with fallback
  const amountSending = formData.swap?.amountSending || 'N/A';
  const amountReceiving = formData.swap?.amountReceiving || 'N/A';
  const sendingCurrency = formData.swap?.sendingCurrency || '';
  const receivingCurrency = formData.swap?.receivingCurrency || '';

  // const agent = formData.bank?.bank || 'N/A';
  // const receiverName = formData.bank?.accountName || 'N/A';
  // const receiverNumber = formData.bank?.accountNumber || 'N/A';
  // const narration = formData.bank?.narration || 'N/A';

  return (
    <div className='bg-gray-100 p-4 mt-2 relative md:-top-30'>
      <div className='flex flex-col gap-y-2'>
        <h5 className='text-[var(--primary-color)] text-[.9rem] font-[600]'>Transaction History</h5>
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
            <Label text={label1} className='font-[600]' style={{ color: 'var(--primary-color)' }} />
            <span className='text-gray-500 text-[.8rem]'>{value1}</span>
          </div>
          <div>
            <Label text={label2} className='font-[600]' style={{ color: 'var(--primary-color)' }} />
            <span className='text-gray-500 text-[.8rem]'>{value2}</span>
          </div>
          <div>
            <Label text={label3} className='font-[600]' style={{ color: 'var(--primary-color)' }} />
            <span className='text-gray-500 text-[.8rem]'>{value3}</span>
          </div>
          <div>
            <Label text={label4} className='font-[600]' style={{ color: 'var(--primary-color)' }} />
            <span className='text-gray-500 text-[.8rem]'>{value4}</span>
          </div>

          <Button label='Edit Details' buttonVariant='secondary' onClick={handleEdit} />
        </div>
      </div>
    </div>
  );
}
