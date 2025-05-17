 import React, { useState } from 'react';
import nextIcon from "../../assets/greaterthansign.png";
import { NavLink, useNavigate } from 'react-router-dom';

export default function Security() {
    const [notificationsEnabled, setNotificationsEnabled] = useState(false);
    const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
    const navigate = useNavigate();

    return (
        <div className='pr-8'>
            <div>
                {/* bread crumb */}
                <div className='flex gap-4 flex-row text-[var(--primary-color)] font-[400]'>
                    <NavLink to="/settings" className='underline text-gray-500'>Settings</NavLink>
                    <div>
                        <img src={nextIcon} alt="next" className='pt-2' />
                    </div>
                    <p>Security Settings</p>
                </div>
                <h2 className='text-[2rem] font-[600] pt-2 text-[var(--primary-color)]'>Security Settings</h2>
            </div>

            {/* settings */}
            <div className='text-[.8rem] px-4 md:px-1 text-[#000000] font-[600]'>
                {/* Use absolute paths for nested routes */}
                <div 
                    className='py-5 border-b border-[#EFEFEF] flex justify-between cursor-pointer'
                    onClick={() => navigate('/settings/security/email-verification')}
                >
                    <p>Email Verification</p>
                    <span><img src={nextIcon} alt="open for option" /></span>
                </div>

                <div 
                    className='py-5 border-b border-[#EFEFEF] flex justify-between cursor-pointer'
                    onClick={() => navigate('/settings/security/id-document')}
                >
                    <p>ID Document</p>
                    <span><img src={nextIcon} alt="open for option" /></span>
                </div>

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

                <div 
                    className='py-5 border-b border-[#EFEFEF] flex justify-between cursor-pointer'
                    onClick={() => navigate('/settings/security/change-pin')}
                >
                    <p>Change Fastest Pin</p>
                    <span><img src={nextIcon} alt="open for option" /></span>
                </div>

                <div 
                    className='py-5 border-b border-[#EFEFEF] flex justify-between cursor-pointer'
                    onClick={() => navigate('/settings/security/password-reset')}
                >
                    <p>Password Reset</p>
                    <span><img src={nextIcon} alt="open for option" /></span>
                </div>
            </div>
        </div>
    );
}