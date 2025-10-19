import React from 'react';
import bglogo from '../../assets/fastestbglogo.png';

export default function SignUpTitle({ h1 }) {
    return (
        <div
            style={{
                backgroundImage: `url(${bglogo})`,
                backgroundSize: '500px',
                backgroundPosition: 'left bottom',
            }}
            className="bg-no-repeat h-[87vh] min-h-[300px] bg-[#EAFBFF] mt-1"
        >
            <div className='flex items-end leading-[1.2] justify-left min-h-[80vh] pb-3 px-10'>
                <h1 className='font-[700] text-[#002455] text-[4.3rem] md:text-[4.5rem]'>
                    {h1}
                </h1>
            </div>
        </div>
    );
}
