// components/IdVerification.js
import React from 'react';
import { NavLink } from 'react-router-dom';
import openSign from "../assets/greaterthansign.png";
import nigerianlogo from "../assets/nigerianlogo.png";
import ugandalogo from "../assets/ugandalogo.png";
import cameroomlogo from "../assets/cameroomlogo.png";
import { KYC_COUNTRIES } from '../services/KYCService';

export default function IdVerification() {
  // Map your country paths to API country codes
  const countryMapping = {
    nigeria: 'NG',
    uganda: 'UG',
    cameroon: 'UG' // Cameroon is not in the schema for now, using UG as fallback
  };

  const countries = [
    {
      country: "Nigeria",
      logo: nigerianlogo,
      path: "nigeria",
      code: "NG"
    },
    {
      country: "Uganda",
      logo: ugandalogo,
      path: "uganda",
      code: "UG"
    },
    {
      country: "Cameroon",
      logo: cameroomlogo,
      path: "cameroon",
      code: "UG" // Fallback code
    },
  ];

  return (
    <div className='py-[2%] px-4'>
      <h1 className='text-[#002455] md:text-[1.5rem] text-[1.3rem] font-[700]'>ID Verification</h1>
      <p className='text-[1rem] text-[var(--primary-color)] font-[500] mb-4'>Select Country</p>

      <div className='text-[.7rem] font-[500]'>
        {countries.map((item, index) => (
          <NavLink
            to={`/dashboard/settings/security/ID/document-type?country=${item.path}&countryCode=${item.code}`} 
            key={index}
          >
            <div className='py-5 border-b border-[#EFEFEF] flex justify-between cursor-pointer hover:bg-[#f9f9f9]'>
              <div className='flex gap-4 items-center'>
                <img src={item.logo} alt={item.country} className='w-[20px]' />
                <span className='text-[.656rem] font-[600]'>{item.country}</span>
              </div>
              <div className='pt-2'>
                <img src={openSign} alt="open for option" />
              </div>
            </div>
          </NavLink>
        ))}
      </div>
    </div>
  );
}