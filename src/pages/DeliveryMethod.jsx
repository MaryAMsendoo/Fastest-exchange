import { AlertCircle } from 'lucide-react'
import React from 'react'
import nigeria from "../assets/svg/ngn.svg";
import ugx from "../assets/svg/ugx.svg";
import cameroom from "../assets/svg/xaf.svg";
import cryptoicon from "../assets/crypto.jpg";
import danger from "../assets/svg/danger.svg";
import { Outlet } from 'react-router-dom';

const DeliveryMethod = () => {
  const countries = [
    { 
      name: "Nigeria", 
      flag: nigeria, 
      currency: "NGN", 
      description: "Bank Transfer Only",
      deliveryMethods: ["Bank Transfer"]
    },
    { 
      name: "Cameroon", 
      flag: cameroom, 
      currency: "XAF", 
      description: "Bank Transfer & Mobile Money",
      deliveryMethods: ["Bank Transfer", "Mobile Money"]
    },
    { 
      name: "Uganda", 
      flag: ugx, 
      currency: "UGX", 
      description: "Bank Transfer, Mobile Money & Cash",
      deliveryMethods: ["Bank Transfer", "Mobile Money", "Cash"]
    },
    { 
      name: "Crypto", 
      flag: cryptoicon,
      currency: "USDT", 
      description: "BEP20, ERC20 & TRC20 Networks",
      deliveryMethods: ["BEP20", "ERC20", "TRC20"]
    }
  ]

  return (
    <div className='pt-4'>
      {/* delivery methods descriptions */}
      <div className='bg-pink-50 md:w-md mt-8 mb-12 rounded p-5 flex flex-col'>
        <div className='flex gap-x-2 text-[.9rem] text-red-700'>
          <img src={danger} alt="Warning" />
          <span className='text-black font-bold'>Available delivery methods for each currency</span>
        </div>
        <div className='flex flex-col gap-y-6 mt-6'>
          {countries.map((country, index) => (
            <div key={`${country.name}-${country.currency}`} className='text-black-700 font-[700]'>
              <div className='flex gap-x-2 items-center mb-1'>
                <img src={country.flag} alt={country.currency} className='w-6 h-6' />
                <span className='font-bold'>{country.name} ({country.currency})</span>
              </div>
              <p className='text-[.8rem] font-[500] text-gray-700 mb-1'>
                {country.description}
              </p>
              <div className='flex flex-wrap gap-1 mt-1'>
                {country.deliveryMethods.map((method, idx) => (
                  <span 
                    key={idx}
                    className='text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full font-medium'
                  >
                    {method}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <Outlet />
    </div>
  )
}

export default DeliveryMethod