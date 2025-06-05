import React from 'react'
import Label from '../atoms/Label'
import { SendIcon } from 'lucide-react'
import Button from '../atoms/Button'
import { useDeliveryContext } from '../auth/DeliveryContext'

export default function Receipt() {
    const { formData } = useDeliveryContext();
    const { data } = formData;

    return (
        <div className='bg-gray-100 p-4 mt-2 relative md:-top-30'>
            <div className='flex flex-col gap-y-2'>
                <h5 className='text-[var(--primary-color)] text-[.9rem] font-[600]'>Transaction History</h5>
                <p className='text-gray-500 text-[.8rem]'>Please confirm your order details</p>

                <div className='w-full bg-white flex justify-between gap-x-2 p-2'>
                    <Label text='You are sending' />
                    <SendIcon size={20} style={{ color: 'var(--secondary-color)' }} />
                    <span>{data?.amountSending || 'N/A'} USD</span>
                </div>

                <div className='w-full bg-white flex justify-between gap-x-2 p-2'>
                    <Label text='They will Receive' />
                    <SendIcon size={20} style={{ color: 'cyan' }} />
                    <span>{data?.amountReceiving || 'N/A'} Ugx</span>
                </div>

                <div className='flex flex-col gap-2'>
                    <div>
                        <Label text='Agent:' className='font-[600]' style={{ color: 'var(--primary-color)' }} />
                        <span className='text-gray-500 text-[.8rem]'>{data?.agent || 'N/A'}</span>
                    </div>
                    <div>
                        <Label text='Receiver UGX MOMO Name' className='font-[600]' style={{ color: 'var(--primary-color)' }} />
                        <span className='text-gray-500 text-[.8rem]'>{data?.receiverName || 'N/A'}</span>
                    </div>
                    <div>
                        <Label text='Receiver UGX MOMO Number' className='font-[600]' style={{ color: 'var(--primary-color)' }} />
                        <span className='text-gray-500 text-[.8rem]'>{data?.receiverNumber || 'N/A'}</span>
                    </div>
                    <div>
                        <Label text='Narration' className='font-[600]' style={{ color: 'var(--primary-color)' }} />
                        <span className='text-gray-500 text-[.8rem]'>{data?.narration || 'N/A'}</span>
                    </div>

                    <Button label='Edit Details' buttonVariant='secondary' />
                </div>
            </div>
        </div>
    )
}
