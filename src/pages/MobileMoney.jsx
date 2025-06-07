import { AirVentIcon } from 'lucide-react'
import React, { useState } from 'react'

const MobileMoney = () => {
    const [selectedNetwork, setSelectedNetwork] = useState('');
  return (

<div className='mt-10 flex flex-row gap-x-6 text-sm font-[600] text-gray-600'>
  <div 
    onClick={() => setSelectedNetwork('mtn')}
    className={`p-4 border rounded-lg cursor-pointer transition-colors ${
      selectedNetwork === 'mtn' ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
    }`}
  >
    <p>MTN Mobile Money</p>
  </div>
  
  <div 
    onClick={() => setSelectedNetwork('airtel')}
    className={`p-4 border rounded-lg cursor-pointer transition-colors ${
      selectedNetwork === 'airtel' ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
    }`}
  >
    <p>Airtel Mobile Money</p>
  </div>
</div>
  )
}

export default MobileMoney