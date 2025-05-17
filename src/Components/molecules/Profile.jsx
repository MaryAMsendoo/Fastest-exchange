import React from 'react';
import avater from "../../assets/avater.png";
import activesymbol from "../../assets/activesymbol.png"



export default function Profile() {
     const data = {name: "Gideon Ikyernum ", city: "Kampala", country: "Uganda"}
    return (
        <div className='flex justify-between rounded border border-[#DAE0FD] p-4'>

            <div className='flex gap-4'>
                <div className='md:h-[65px] md:w-[65px] h-[50px] w-[50px] rounded-full bg-[#DAE0FD] flex items-center justify-center'>
                    <div>
                        <img src={avater} alt="profile picture" />
                    </div>
                </div>
                <div className='md:pt-3 pt-1 text-[#555D68]'>
                    <p className='text-[.8rem] font-[500] flex gap-x-1'>
                        <span>{data.name}</span><span><img src={activesymbol} alt="active" className='w-[15px]' /></span></p>
                    <p className='text-[.7rem]'>{data.city}, {data.country}</p>
                </div>
            </div>
        </div>
    )
}
