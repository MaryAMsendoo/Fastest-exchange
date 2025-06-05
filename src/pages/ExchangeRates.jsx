import React, { useState } from 'react';
import countries from '../Components/Countries';
import ExchangeRateModal from '../Components/molecules/ExchangeRateModal';

export default function ExchangeRates() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRate, setSelectedRate] = useState(null);

  const handleRowClick = (country, index) => {
    // Set the selected exchange rate data
    setSelectedRate({
      from: country.name,
      to: country.name, // You might want to change this logic
      rate: '1,530.00',
      lowRate: '0.00',
      minAmount: '0.00',
      index: index
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedRate(null);
  };

  return (
    <div className='px-[2%] py-[3%]'>
      <div>
        <h2 className='text-[var(--primary-color)] text-[1.5rem] font-[700] mb-2'>Exchange Rates</h2>
        <p className='text-gray-600 text-[.9rem] mb-8'>
          These are our current exchange rates which may vary depending on the market.
        </p>
                
        <div className='bg-white border-t border-gray-200 overflow-hidden'>
          <table className="w-full">
            <thead>
              <tr className="bg-white font-bold">
                <th className="px-6 py-4 text-left text-sm text-gray-700">From</th>
                <th className="px-6 py-4 text-left text-sm text-gray-700">To</th>
                <th className="px-6 py-4 text-left text-sm text-gray-700">Rate</th>
                <th className="px-6 py-4 text-left text-sm text-gray-700">Rate (Low Amount)</th>
                <th className="px-6 py-4 text-left text-sm text-gray-700">Low Amount Limit</th>
              </tr>
            </thead>
            <tbody>
              {countries.map((country, index) => (
                <tr 
                  key={index} 
                  className={`${index % 2 !== 0 ? 'bg-white' : 'bg-gray-50'} hover:bg-gray-100 cursor-pointer transition-colors duration-150`}
                  onClick={() => handleRowClick(country, index)}
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      {/* flag/icon here */}
                      <span className="text-sm font-medium text-gray-900">{country.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      {/* flag/icon here */}
                      <span className="text-sm font-medium text-gray-900">{country.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-medium text-gray-900">1,530.00</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-600">0.00</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-600">0.00</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Only render modal when isModalOpen is true */}
      {isModalOpen && selectedRate && (
        <ExchangeRateModal 
          heading={`Exchange rate for ${selectedRate.from} to ${selectedRate.to}`}
          selectedRate={selectedRate}
          closeModal={closeModal}
        />
      )}
    </div>
  );
}