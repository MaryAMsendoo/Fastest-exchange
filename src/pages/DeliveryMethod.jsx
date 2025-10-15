import { AlertCircle } from 'lucide-react'
import React from 'react'
import nigeria from "../assets/svg/ngn.svg";
import ugx from "../assets/svg/ugx.svg";
import cameroom from "../assets/svg/xaf.svg";
import danger from "../assets/svg/danger.svg";
import { Outlet } from 'react-router-dom';


const DeliveryMethod = () => {
  const countries = [
    { name: "Nigeria", flag: nigeria, currency: "NGN", description: "Only Bank Transfer" },
    { name: "Cameroon", flag: cameroom, currency: "XAF", description: "Only Mobile Transfer" },
    { name: "Uganda", flag: ugx, currency: "UGX", description: "Bank Transfer, Mobile Money & Cash" },
  ]

  return (
    <div className='pt-10'>

      {/* delivery methods descriptions */}
      <div className='bg-pink-50 md:w-md mt-8 mb-12 rounded p-5 flex flex-col'>
        <div className='flex gap-x-2 text-[.9rem] text-red-700'>
          <img src={danger} alt="Warning" />
          <span className='text-black font-bold'>Here are the delivery methods for our various countries</span>
        </div>
        <div className='flex flex-col gap-y-6 mt-6'>
          {countries.map((country, index) => (
            <div key={`${country.name}-${country.currency}`} className='text-black-700 font-[700]'>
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