import React from 'react';
import avater from "../assets/avater.png";
import { Copy } from 'lucide-react';

export default function Referrals() {
    return (
        <div className='pb-[3%] md:pt-[4%] pt-[7%] px-[8%]'>
            <div>
                <h1 className='text-[var(--primary-color)] md:text-[2.5rem] text-[2rem] font-[800]'>Refferals</h1>
                <p className='text-[1rem] text-[var(--primary-color)] mb-4'>Earn up to 3% commission</p>
            </div>

            <div className="grid md:grid-cols-12 gap-6 text-[1rem] text-gray-600">
                <div className="col-span-8">
                    <div className=' flex mr-8 flex-col gap-2 border-b-1 py-5 border-[#CCCCCC]'>
                        <p className='flex justify-between'><span>Total Referrals</span> <span>0</span></p>
                        <p className='flex justify-between'><span>Total Earnings</span> <span>$ 0.00</span></p>
                    </div>

                    <div className='py-4 pr-6'>
                        <p className='pb-6'>Start Earning</p>

                        <p className='text-[1rem] lowercase'>Your Referral Code</p>
                        <div className='flex gap-x-6 justify-between'>
                            <p className='font-bold text-[1.1rem]'>DPTA3223</p>
                            <span><Copy size={18} /></span>
                        </div>

                        <p className='text-[1rem] lowercase mt-6'>
                            <span>Your Referral Link</span>
                        </p>
                        <div className='flex gap-x-6 justify-between'>
                            <p className='font-bold text-[1.1rem] py-2 border-b-1 border-[#CCCCCC]'>https://fastest.exchange/ref/DPTA3223</p>
                            <span><Copy size={18} /></span>
                        </div>

                        <p className='py-8 border-b-1 border-[#CCCCCC]'>Have questions? Read our FAQs</p>
                    </div>

                </div>


                <div className="md:col-span-4 col-span-8 pt-5 px-5 text-[#70798D] border-1 border-[#CCCCCC]">
                    <div className='md:pb-2 pb-4 border-b-1 border-[#CCCCCC] text-[#002455] text-[1rem] font-bold'>
                        <h3>Commission <br /> History</h3>
                    </div>

                    <div className='flex flex-col items-center justify-center'>
                        <div className='md:h-[55px] md:w-[55px] h-[50px] w-[50px] mt-8 rounded-full bg-[#DAE0FD] flex items-center justify-center'>
                            <div>
                                <img src={avater} alt="profile picture" />
                            </div>
                        </div>

                        <p className='text-[1rem] leading-[2] text-center md:pt-[4] py-10 font-800 '>Your commissions <br /> will appear here</p>
                    </div>
                </div>
            </div>
        </div>
    )
}



