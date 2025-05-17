import React from 'react';
import EditButton from '../../Components/atoms/EditButton';
import { NavLink } from 'react-router-dom';
import nextIcon from "../../assets/greaterthansign.png"

export default function AccountSetting() {
    const personalInformation = {
        firstName: "Gideon",
        lastName: "Ikyernum",
        emailAddress: "gideonikyernum@gmail.com",
        phone: "+254 345 346 46",
        country: "Uganda",
        cityOrState: "Kampala, East Legon",
        postalCode: "900001",
        taxId: "AS3344GGE",
    };

    return (
        <div>
            <div>
                {/* bread crumb */}
                <div className='flex gap-4 flex-row text-[var(--primary-color)] font-[400]'>
                    <NavLink to="/settings" className='underline text-gray-500'>Settings</NavLink>
                    <div>
                        <img src={nextIcon} alt="next" className='pt-2' />
                    </div>
                    <p>Account Settings</p>
                </div>
                <h1 className='text-[2rem] font-[600] pt-2 text-[var(--primary-color)]'>Account Settings</h1>
            </div>

            {/* Section 1 - Personal Information */}
            <div className='py-2 px-6 pt-4 text-[#555D68] border border-[#DAE0FD] rounded-b'>
                <div className='flex justify-between'>
                    <p className='text-[.8rem] font-[500]'>Personal Information</p>
                    <EditButton />
                </div>

                <div className='flex flex-col md:flex-row gap-6 md:gap-20 md:text-[.8rem] text-[.7rem] mt-3'>
                    <div className='flex flex-col gap-4'>
                        <div className='flex flex-col gap-y-1'>
                            <p>First Name</p>
                            <p className='font-[500]'>{personalInformation.firstName}</p>
                        </div>
                        <div className='flex flex-col gap-y-1'>
                            <p>Email Address</p>
                            <p className='font-[500]'>{personalInformation.emailAddress}</p>
                        </div>
                    </div>

                    <div className='flex flex-col gap-4'>
                        <div className='flex flex-col gap-y-1'>
                            <p>Last Name</p>
                            <p className='font-[500]'>{personalInformation.lastName}</p>
                        </div>
                        <div className='flex flex-col gap-y-1'>
                            <p>Phone</p>
                            <p className='font-[500]'>{personalInformation.phone}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Section 2 - Address */}
            <div className='py-2 px-6 mt-4 text-[#555D68] border border-[#DAE0FD] rounded'>
                <div className='flex justify-between'>
                    <p className='text-[.8rem] font-[500]'>Address</p>

                </div>

                <div className='flex flex-col md:flex-row gap-6 md:gap-45 md:text-[.9rem] text-[.8rem] mt-3'>
                    <div className='flex flex-col gap-4'>
                        <div className='flex flex-col gap-y-1'>
                            <p>Country</p>
                            <p className='font-[500]'>{personalInformation.country}</p>
                        </div>
                        <div className='flex flex-col gap-y-1'>
                            <p>Postal Code</p>
                            <p className='font-[500]'>{personalInformation.postalCode}</p>
                        </div>
                    </div>

                    <div className='flex flex-col gap-4'>
                        <div className='flex flex-col gap-y-1'>
                            <p>City/State</p>
                            <p className='font-[500]'>{personalInformation.cityOrState}</p>
                        </div>
                        <div className='flex flex-col gap-y-1'>
                            <p>Tax ID</p>
                            <p className='font-[500]'>{personalInformation.taxId}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
