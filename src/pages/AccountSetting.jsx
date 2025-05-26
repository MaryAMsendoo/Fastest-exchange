import React from 'react';
import EditButton from '../Components/atoms/EditButton';
import { useUser } from '../Components/auth/UserContext';
import { NavLink, Outlet } from 'react-router-dom';

export default function AccountSetting() {
    const { user } = useUser(); // get user from context

    return (
        <div>
            <h1 className='text-[1.5rem] font-[600] pt-2 text-[var(--primary-color)]'>Account Settings</h1>

            {/* Section 1 - Personal Information */}
            <div className='py-2 px-6 pt-4 text-[#555D68] border border-[#DAE0FD] rounded-b'>
                <div className='flex justify-between'>
                    <p className='text-[.8rem] font-[500]'>Personal Information</p>
                    <NavLink to="edit-profile">
                        <EditButton />
                    </NavLink> {/* this should link to the edit page */}
                </div>

                <div className='flex flex-col md:flex-row gap-6 md:gap-20 md:text-[.8rem] text-[.7rem] mt-3'>
                    <div className='flex flex-col gap-4'>
                        <div className='flex flex-col gap-y-1'>
                            <p>First Name</p>
                            <p className='font-[500]'>{user?.firstName}</p>
                        </div>
                        <div className='flex flex-col gap-y-1'>
                            <p>Email Address</p>
                            <p className='font-[500]'>{user?.email}</p>
                        </div>
                    </div>

                    <div className='flex flex-col gap-4'>
                        <div className='flex flex-col gap-y-1'>
                            <p>Last Name</p>
                            <p className='font-[500]'>{user?.lastName}</p>
                        </div>
                        <div className='flex flex-col gap-y-1'>
                            <p>Phone</p>
                            <p className='font-[500]'>{user?.phone}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Section 2 - Address */}
            <div className='py-2 px-6 mt-4 text-[#555D68] border border-[#DAE0FD] rounded'>
                <div className='flex justify-between'>
                    <p className='text-[.8rem] font-[500]'>Address</p>
                </div>

                <div className='flex flex-col md:flex-row gap-6 md:gap-20 md:text-[.8rem] text-[.7rem] mt-3'>
                    <div className='flex flex-col gap-4'>
                        <div className='flex flex-col gap-y-1'>
                            <p>Country</p>
                            <p className='font-[500]'>{user?.country}</p>
                        </div>
                        <div className='flex flex-col gap-y-1'>
                            <p>Postal Code</p>
                            <p className='font-[500]'>{user?.postalCode}</p>
                        </div>
                    </div>

                    <div className='flex flex-col gap-4'>
                        <div className='flex flex-col gap-y-1'>
                            <p>City/State</p>
                            <p className='font-[500]'>{user?.city}</p>
                        </div>
                        <div className='flex flex-col gap-y-1'>
                            <p>Tax ID</p>
                            <p className='font-[500]'>{user?.taxId}</p>
                        </div>
                    </div>
                </div>
            </div>
            <Outlet />
        </div>
    );
}
