// src/components/ExchangeRates.js
import React, { useState, useEffect } from 'react';
import { exchangeRateService } from '../services/exchangeRateService';
import Loading from '../components/atoms/Loading';
import ExchangeRateModal from '../components/molecules/ExchangeRateModal';

export default function ExchangeRates() {
  const [rates, setRates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRate, setSelectedRate] = useState(null);

  useEffect(() => {
    const fetchRates = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await exchangeRateService.getAdminRates();
        setRates(Array.isArray(response.data) ? response.data : []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch rates');
      } finally {
        setLoading(false);
      }
    };

    fetchRates();
  }, []);

  const handleRowClick = (rate, index) => {
    setSelectedRate({
      id: rate.id,
      from: rate.currency_from,
      to: rate.currency_to,
      rate: rate.rate || '0.00',
      lowRate: rate.low_amount || '0.00',
      minAmount: rate.low_amount_limit || '0.00',
      index: index
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedRate(null);
  };

  const refetch = () => {
    setLoading(true);
    setError(null);
    exchangeRateService.getAdminRates()
      .then(response => {
        setRates(Array.isArray(response.data) ? response.data : []);
      })
      .catch(err => {
        setError(err.response?.data?.message || 'Failed to fetch rates');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  if (loading) return <Loading />;
  
  if (error) return (
    <div className="p-4">
      <div className="bg-red-100 w-full flex justify-between items-center flex-row border border-red-400 text-red-700 px-4 py-3 rounded">
        <p>Failed to load exchange rates: {error}</p>
        <button 
          onClick={refetch}
          className="px-4 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700"
        >
          Retry
        </button>
      </div>
    </div>
  );

  return (
    <div className='px-[2%] py-[3%]'>
      <div>
        <h2 className='text-[var(--primary-color)] text-[1.5rem] font-[700] mb-2'>Exchange Rates</h2>
        <p className='text-gray-600 text-[.9rem] mb-8'>
          These are our current exchange rates which may vary depending on the market.
        </p>
        
        {rates.length === 0 ? (
          <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded">
            <p>No exchange rates available</p>
          </div>
        ) : (
          <div className='bg-white border-t border-gray-200 overflow-x-auto'>
            <table className="w-full min-w-[600px]">
              <thead>
                <tr className="bg-gray-50 font-bold">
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
                    className={`${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'} hover:bg-gray-100 cursor-pointer transition-colors duration-150`}
                    onClick={() => handleRowClick(rate, index)}
                  >
                    <td className="px-6 py-4">
                      <span className="text-sm font-medium text-gray-900">{rate.currency_from}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-medium text-gray-900">{rate.currency_to}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-medium text-gray-900">
                        {parseFloat(rate.rate || 0).toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 6
                        })}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-600">
                        {rate.low_amount ? parseFloat(rate.low_amount).toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 6
                        }) : 'N/A'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-600">
                        {rate.low_amount_limit ? parseFloat(rate.low_amount_limit).toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2
                        }) : 'N/A'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Exchange Rate Modal */}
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