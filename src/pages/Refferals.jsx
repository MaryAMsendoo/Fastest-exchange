import React from 'react';
import avater from "../assets/avater.png";
import { Copy } from 'lucide-react';

export default function Referrals() {
    return (
        <div className='pb-[3%] md:pt-[4%] pt-[7%] px-[4%] md:px-[8%]'>
            <div className='mb-6'>
                <h1 className='text-[var(--primary-color)] text-[1.75rem] md:text-[2.5rem] font-[800]'>Referrals</h1>
                <p className='text-[0.875rem] md:text-[1rem] text-[var(--primary-color)]'>Earn up to 3% commission</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-[0.875rem] md:text-[1rem] text-gray-600">
                {/* Main Content Section */}
                <div className="lg:col-span-8">
                    {/* Stats Section */}
                    <div className='flex flex-col gap-2 border-b-1 py-5 border-[#CCCCCC] lg:mr-8'>
                        <p className='flex justify-between whitespace-nowrap'>
                            <span>Total Referrals</span> 
                            <span>0</span>
                        </p>
                        <p className='flex justify-between whitespace-nowrap'>
                            <span>Total Earnings</span> 
                            <span>$ 0.00</span>
                        </p>
                    </div>

                    {/* Referral Info Section */}
                    <div className='py-4 lg:pr-6'>
                        <p className='pb-6 font-semibold'>Start Earning</p>

                        {/* Referral Code */}
                        <div className='mb-6'>
                            <p className='text-[0.875rem] md:text-[1rem] lowercase mb-2'>Your Referral Code</p>
                            <div className='flex gap-x-4 justify-between items-center'>
                                <p className='font-bold text-[1rem] md:text-[1.1rem]'>DPTA3223</p>
                                <button className='flex-shrink-0'>
                                    <Copy size={18} />
                                </button>
                            </div>
                        </div>

                        {/* Referral Link */}
                        <div className='mb-6'>
                            <p className='text-[0.875rem] md:text-[1rem] lowercase mb-2'>
                                Your Referral Link
                            </p>
                            <div className='flex gap-x-4 justify-between items-center'>
                                <p className='font-bold text-[0.9rem] md:text-[1.1rem] py-2 border-b-1 border-[#CCCCCC] overflow-hidden text-ellipsis whitespace-nowrap flex-1'>
                                    https://fastest.exchange/ref/DPTA3223
                                </p>
                                <button className='flex-shrink-0'>
                                    <Copy size={18} />
                                </button>
                            </div>
                        </div>

                        {/* FAQ Link */}
                        <p className='py-6 md:py-8 border-b-1 border-[#CCCCCC]'>
                            Have questions? Read our FAQs
                        </p>
                    </div>
                </div>

                {/* Commission History Sidebar */}
                <div className="lg:col-span-4 pt-5 px-5 text-[#70798D] border-1 border-[#CCCCCC] rounded-lg">
                    <div className='pb-4 md:pb-2 border-b-1 border-[#CCCCCC] text-[#002455] text-[1rem] font-bold'>
                        <h3>Commission History</h3>
                    </div>

                    <div className='flex flex-col items-center justify-center py-8'>
                        <div className='h-[50px] w-[50px] md:h-[55px] md:w-[55px] rounded-full bg-[#DAE0FD] flex items-center justify-center'>
                            <img src={avater} alt="profile picture" />
                        </div>

                        <p className='text-[0.875rem] md:text-[1rem] leading-[1.6] text-center pt-6 md:pt-8 pb-4 font-semibold'>
                            Your commissions will appear here
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}