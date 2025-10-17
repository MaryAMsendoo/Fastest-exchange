// src/components/AccountSetting.js
import React from 'react';
import EditButton from '../Components/atoms/EditButton';
import { useUser } from '../Components/auth/UserContext';
import { NavLink, Outlet } from 'react-router-dom';
// import { getUserProperty } from '../utils/userHelpers'; // Import the helper

export default function AccountSetting() {
  const { user } = useUser();
  
  console.log('User context:', user); // Debugging

  return (
    <div>
      <h1 className='text-5xl font-[600] px-6 pt-6 text-[var(--primary-color)]'>Account Settings</h1>

      {/* Section 1 - Personal Information */}
      <div className='py-2 px-6 pt-4 text-[#555D68] rounded-b border-[#DAE0FD]'>
        <div className='flex justify-between'>
          <p className='text-[1rem] font-bold'>Personal Information</p>
          <NavLink to="edit-profile">
            <EditButton />
          </NavLink>
        </div>

        <div className='flex flex-col md:flex-row  gap-6 md:gap-20 md:text-[.9rem] text-[.8rem] mt-3'>
          <div className='flex flex-col gap-4'>
            <div className='flex flex-col gap-y-1'>
              <p className='text-gray-500'>First Name</p>
              <p className='font-bold'>{user?.complete_signup?.first_name}</p>
            </div>
            <div className='flex flex-col gap-y-1'>
              <p className='text-gray-500'>Email Address</p>
              <p className='font-bold'>{getUserProperty(user, 'email')}</p>
            </div>
          </div>

          <div className='flex flex-col gap-4'>
            <div className='flex flex-col gap-y-1'>
              <p className='text-gray-500'>Last Name</p>
              <p className='font-bold'>{user?.complete_signup?.last_name}</p>
            </div>
            <div className='flex flex-col gap-y-1'>
              <p className='text-gray-500'>Phone</p>
              <p className='font-bold'>{user?.complete_signup?.phone_number}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Section 2 - Address */}
      <div className='py-2 px-6 mt-4 text-[#555D68] rounded'>
        <div className='flex justify-between'>
          <p className='text-[.8rem] font-bold'>Address</p>
        </div>

        <div className='flex flex-col md:flex-row gap-8 md:gap-20 md:text-[.9rem] text-[.8rem] mt-3'>
          <div className='flex flex-col gap-4'>
            <div className='flex flex-col gap-y-1'>
              <p className='text-gray-500'>Country</p>
              <p className='font-bold'>{user?.complete_signup?.country}</p>
            </div>
            <div className='flex flex-col gap-y-1'>
              <p className='text-gray-500'>Postal Code</p>
              <p className='font-bold'>{user?.complete_signup?.postal_code}</p>
            </div>
          </div>

          <div className='flex flex-col gap-4'>
            <div className='flex flex-col gap-y-1'>
              <p className='text-gray-500'>City/State</p>
              <p className='font-bold'>{user?.complete_signup?.town_city}</p>
            </div>
            <div className='flex flex-col gap-y-1'>
              <p className='text-gray-500'>Tax ID</p>
              <p className='font-bold'>{getUserProperty(user, 'taxId')}</p>
            </div>
          </div>
        </div>
      </div>
      
      <Outlet />
    </div>
  );
}

export const getUserProperty = (user, property) => {
  if (!user) return 'Not set';
  
  const propertyMap = {
    // Personal info
    firstName: user.first_name || user.firstName,
    lastName: user.last_name || user.lastName,
    phone: user.phone_number || user.phone,
    email: user.email,
    
    // Address info
    country: user.country,
    postalCode: user.postal_code || user.postalCode,
    city: user.town_city || user.city || user.state,
    taxId: user.tax_id || user.taxId,
    
    // Additional fields from your API
    dateOfBirth: user.date_of_birth,
    occupation: user.occupation,
    residentialArea1: user.residential_area_1,
    residentialArea2: user.residential_area_2,
    area: user.area
  };
  
  return propertyMap[property] || 'Not set';
};