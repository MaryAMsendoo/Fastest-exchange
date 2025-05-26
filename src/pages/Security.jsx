import React, { useState } from 'react';
import nextIcon from "../assets/greaterthansign.png";
import { NavLink, Outlet } from 'react-router-dom';

export default function Security() {
    const [notificationsEnabled, setNotificationsEnabled] = useState(false);
    const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);

    return (
        <div className='pr-8'>
            <div>
                <h2 className='text-[1.5rem] font-[600] pt-2 mb-4 text-[var(--primary-color)]'>Security Settings</h2>
            </div>

            {/* settings */}
            <div className='text-[.8rem] px-4 md:px-1 text-gray-600 font-[600]'>

                <NavLink to='email-verification'
                    className='py-5 relative border-b border-[#EFEFEF] flex justify-between cursor-pointer'
                >
                    <p>Email Verification</p>
                    <span><img src={nextIcon} alt="open for option" /></span>
                    <span className='px-10 absolute right-6 top-4 py-1 text-[.6rem] bg-green-700 text-white rounded-[20px] items-center'>Verified</span>
                </NavLink>

                <NavLink to='ID'
                    className='py-5 border-b border-[#EFEFEF] relative flex justify-between cursor-pointer'
                >
                    <p>ID Document</p>
                    <span><img src={nextIcon} alt="open for option" /></span>
                    <span className='px-8 absolute right-6 top-4 py-1 text-[.6rem] bg-red-700 text-white rounded-[20px] items-center'>Unverified</span>
                </NavLink>

                <div className='py-5 border-b border-[#EFEFEF] flex justify-between items-center'>
                    <p>Allow Notifications</p>
                    <button
                        onClick={() => setNotificationsEnabled(!notificationsEnabled)}
                        className={`relative inline-flex h-5 w-11 items-center rounded-full cursor-pointer transition-colors focus:outline-none ${notificationsEnabled ? 'bg-green-700' : 'bg-gray-200'}`}
                    >
                        <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${notificationsEnabled ? 'translate-x-6' : 'translate-x-1'}`}
                        />
                    </button>
                </div>

                <div className='py-5 border-b border-[#EFEFEF] flex justify-between items-center'>
                    <p>Two Factor Authentication</p>
                    <button
                        onClick={() => setTwoFactorEnabled(!twoFactorEnabled)}
                        className={`relative inline-flex h-5 w-11 items-center rounded-full cursor-pointer transition-colors focus:outline-none ${twoFactorEnabled ? 'bg-green-700' : 'bg-gray-200'}`}
                    >
                        <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${twoFactorEnabled ? 'translate-x-6' : 'translate-x-1'}`}
                        />
                    </button>
                </div>

                <NavLink to='reset-pin'
                    className='py-5 border-b border-[#EFEFEF] flex justify-between cursor-pointer'>
                    <p>Change Fastest Pin</p>
                    <span><img src={nextIcon} alt="open for option" /></span>
                </NavLink>

                <NavLink to='password-reset'
                    className='py-5 border-b border-[#EFEFEF] flex justify-between cursor-pointer'
                >
                    <p>Password Reset</p>
                    <span><img src={nextIcon} alt="open for option" /></span>
                </NavLink>
            </div>

            {/* This is where nested routes will render */}
            <Outlet />
        </div>
    );
}