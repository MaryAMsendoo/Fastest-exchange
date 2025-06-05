import { AlertCircle } from 'lucide-react'
import React from 'react'
import nigeria from "../assets/NG.png";
import ugx from "../assets/ugx.png";
import cameroom from "../assets/cam.png";
import { Outlet } from 'react-router-dom';
import DeliveryOptions from '../Components/molecules/DeliveryOptions';


const DeliveryMethod = () => {
  const countries = [
    { name: "Nigeria", flag: nigeria, currency: "NGN", description: "Only Bank Transfer" },
    { name: "Cameroon", flag: cameroom, currency: "XAF", description: "Only Mobile Transfer" },
    { name: "Uganda", flag: ugx, currency: "UGX", description: "Bank Transfer, Mobile Money & Cash" },
  ]

  return (
    <div className='md:pt-6 pt-10 px-[2.5%]'>

      {/* delivery methods descriptions */}
      <div className='bg-pink-50 md:w-md mt-8 mb-12 rounded p-4 flex flex-col'>
        <div className='flex gap-x-2 text-[.9rem] text-red-700'>
          <AlertCircle className='mt-2 md:mt-0' />
          <span className='text-gray-700 font-[600]'>Here are the delivery methods for our various countries</span>
        </div>
        <div className='flex flex-col gap-y-6 mt-6'>
          {countries.map((country, index) => (
            <div key={country} className='text-gray-700 font-[600]'>
              <div className='flex gap-x-2'>
                <img src={country.flag} alt={country.currency} />
                <span>{country.name}</span>
              </div>
              <p className='text-[.8rem] font-[500]'>{country.description}</p>
            </div>
          ))}
        </div>
      </div>
      <Outlet />
    </div>
  )
}

export default DeliveryMethod