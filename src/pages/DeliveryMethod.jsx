import React from 'react'
import { useSwap } from '../context/SwapContext'
import nigeria from "../assets/svg/ngn.svg";
import ugx from "../assets/svg/ugx.svg";
import cameroom from "../assets/svg/xaf.svg";
import usd from "../assets/svg/usd.svg";
import cryptoicon from "../assets/crypto.jpg";
import danger from "../assets/svg/danger.svg";
import { Outlet } from 'react-router-dom';

const DeliveryMethod = () => {
  const { conversion, availableMethods } = useSwap()

  // Map currency codes to country info
  const currencyInfo = {
    'NGN': { 
      name: "Nigeria", 
      flag: nigeria, 
      currency: "NGN"
    },
    'XAF': { 
      name: "Cameroon", 
      flag: cameroom, 
      currency: "XAF"
    },
    'UGX': { 
      name: "Uganda", 
      flag: ugx, 
      currency: "UGX"
    },
    'USD': { 
      name: "United States", 
      flag: usd, 
      currency: "USD"
    },
    'USDT': { 
      name: "Crypto", 
      flag: cryptoicon,
      currency: "USDT"
    }
  }

  // Map method IDs to display names
  const methodDisplayNames = {
    'bank-transfer': 'Bank Transfer',
    'mobile-money': 'Mobile Money',
    'cash': 'Cash',
    'bep20': 'USDT-BEP20',
    'erc20': 'USDT-ERC20',
    'trc20': 'USDT-TRC20'
  }

  // Get current currency info
  const currentCurrency = conversion.currencyTo
  const currentCountry = currencyInfo[currentCurrency]

  // If no currency selected or no available methods, don't show the banner
  if (!currentCurrency || !availableMethods.deliveryMethods.length) {
    return (
      <div className='pt-4'>
        <Outlet />
      </div>
    )
  }

  return (
    <div className='pt-4'>
      {/* Dynamic delivery methods description */}
      <div className='bg-pink-50 md:w-md mt-8 mb-12 rounded p-5 flex flex-col'>
        <div className='flex gap-x-2 text-[.9rem] text-red-700'>
          <img src={danger} alt="Warning" />
          <span className='text-black font-bold'>
            Available delivery methods for {currentCountry?.name} ({currentCurrency})
          </span>
        </div>
        
        <div className='mt-4'>
          <div className='text-black-700 font-[700]'>
            <div className='flex gap-x-2 items-center mb-2'>
              <img src={currentCountry?.flag ?? '/src/assets/svg/btc.svg'} alt={currentCurrency} className='w-6 h-6' />
              <span className='font-bold'>{currentCountry?.name} ({currentCurrency})</span>
            </div>
            
            <div className='flex flex-wrap gap-2 mt-2'>
              {availableMethods.deliveryMethods.map((methodId, index) => (
                <span 
                  key={methodId}
                  className='text-xs bg-blue-100 text-blue-800 px-3 py-2 rounded-full font-medium border border-blue-200'
                >
                  {methodDisplayNames[methodId] || methodId}
                </span>
              ))}
            </div>
            
            {/* Optional: Show description based on available methods count */}
            <p className='text-[.8rem] font-[500] text-gray-700 mt-3'>
              {availableMethods.deliveryMethods.length === 1 
                ? `Only ${methodDisplayNames[availableMethods.deliveryMethods[0]]} available`
                : `${availableMethods.deliveryMethods.length} delivery methods available`
              }
            </p>
          </div>
        </div>
      </div>
      
      <Outlet />
    </div>
  )
}

export default DeliveryMethod