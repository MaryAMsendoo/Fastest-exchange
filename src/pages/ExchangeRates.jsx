import React, { useState, useEffect } from 'react';
import countries from '../Components/Countries';
import ExchangeRateModal from '../Components/molecules/ExchangeRateModal';
import { getExchangeRates } from '../services/endPoints';

export default function ExchangeRates() {
  // precious api satrts 
  // const [rates, setRates] = useState([]);
  // const [loading, setLoading] = useState(true);
  //  const [error, setError] = useState(null); // precious code end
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
// precious code for api starts
  // useEffect(() => {
  //   setLoading(true);
  //   getExchangeRates()
  //     .then((res) => {
  //       setRates(Array.isArray(res.data) ? res.data : [res.data]);
  //       setLoading(false);
  //     })
  //     .catch(() => {
  //       setError("Failed to load exchange rates");
  //       setLoading(false);
  //     });
  // }, []);

  // if (loading) return <div>Loading exchange rates...</div>;
  // if (error) return <div>{error}</div>; // precious code end

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedRate(null);
  };

//   return (
//     <div className='px-[2%] py-[3%]'>
//       <div>
//         <h2 className='text-[var(--primary-color)] text-[1.5rem] font-[700] mb-2'>Exchange Rates</h2>
//         <p className='text-gray-600 text-[.9rem] mb-8'>
//           These are our current exchange rates which may vary depending on the market.
//         </p>
                
//         <div className='bg-white border-t border-gray-200 overflow-hidden'>
//           <table className="w-full">
//             <thead>
//               <tr className="bg-white font-bold">
//                 <th className="px-6 py-4 text-left text-sm text-gray-700">From</th>
//                 <th className="px-6 py-4 text-left text-sm text-gray-700">To</th>
//                 <th className="px-6 py-4 text-left text-sm text-gray-700">Rate</th>
//                 <th className="px-6 py-4 text-left text-sm text-gray-700">Rate (Low Amount)</th>
//                 <th className="px-6 py-4 text-left text-sm text-gray-700">Low Amount Limit</th>
//               </tr>
//             </thead>
//             <tbody>
//               {countries.map((country, index) => (
//                 <tr 
//                   key={index} 
//                   className={`${index % 2 !== 0 ? 'bg-white' : 'bg-gray-50'} hover:bg-gray-100 cursor-pointer transition-colors duration-150`}
//                   onClick={() => handleRowClick(country, index)}
//                 >
//                   <td className="px-6 py-4">
//                     <div className="flex items-center space-x-3">
//                       {/* flag/icon here */}
//                       <span className="text-sm font-medium text-gray-900">{country.name}</span>
//                     </div>
//                   </td>
//                   <td className="px-6 py-4">
//                     <div className="flex items-center space-x-3">
//                       {/* flag/icon here */}
//                       <span className="text-sm font-medium text-gray-900">{country.name}</span>
//                     </div>
//                   </td>
//                   <td className="px-6 py-4">
//                     <span className="text-sm font-medium text-gray-900">1,530.00</span>
//                   </td>
//                   <td className="px-6 py-4">
//                     <span className="text-sm text-gray-600">0.00</span>
//                   </td>
//                   <td className="px-6 py-4">
//                     <span className="text-sm text-gray-600">0.00</span>
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       </div>

//       {/* Only render modal when isModalOpen is true */}
//       {isModalOpen && selectedRate && (
//         <ExchangeRateModal 
//           heading={`Exchange rate for ${selectedRate.from} to ${selectedRate.to}`}
//           selectedRate={selectedRate}
//           closeModal={closeModal}
//         />
//       )}
//     </div>
//   );
// }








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
              {rates.map((rate, index) => (
                <tr 
                  key={rate.id || index} 
                  className={`${index % 2 !== 0 ? 'bg-white' : 'bg-gray-50'} hover:bg-gray-100 cursor-pointer transition-colors duration-150`}
                  onClick={() => {
                    setSelectedRate({
                      from: rate.currency_from,
                      to: rate.currency_to,
                      rate: rate.rate,
                      lowRate: rate.low_rate,
                      minAmount: rate.minimum_amount,
                      index: index
                    });
                    setIsModalOpen(true);
                  }}
                >
                  <td className="px-6 py-4">
                    <span className="text-sm font-medium text-gray-900">{rate.currency_from}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-medium text-gray-900">{rate.currency_to}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-medium text-gray-900">{rate.rate}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-600">{rate.low_rate || '0.00'}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-600">{rate.minimum_amount || '0.00'}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      </div>
        );
 }
