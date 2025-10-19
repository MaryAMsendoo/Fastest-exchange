// src/components/ExchangeRates.jsx
import React, { useState, useEffect } from 'react';
import { exchangeRateService } from '../services/exchangeRateService';
import { getCurrencyIcon } from '../utils/currencyIcons';
import Loader from '../Components/atoms/Loader';
import ExchangeRateModal from '../Components/molecules/ExchangeRateModal';

export default function ExchangeRates() {
  const [rates, setRates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRate, setSelectedRate] = useState(null);

  const renderCurrencyCell = (currency) => {
    const trimmed = currency?.trim() || '';
    const normalized = trimmed.toUpperCase();
    const icon = getCurrencyIcon(normalized);

    return (
      <div className="flex items-center gap-2">
        {icon ? (
          <img
            src={icon}
            alt={`${normalized} icon`}
            className="w-6 h-6 rounded-full"
          />
        ) : (
          <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-xs font-semibold text-gray-600">
            {normalized.slice(0, 1) || '?'}
          </div>
        )}
        <span className="text-sm font-medium text-black-400">{trimmed || 'N/A'}</span>
      </div>
    );
  };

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

  if (loading) return <Loader />;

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
    <div className='px-[2%] py-[5%] '>
      <div className='pt-12'>
        <h2 className='text-[var(--primary-color)] text-4xl font-bold mb-2'>Exchange Rates</h2>
        <p className='text-gray-400 text-[.9rem] mb-8'>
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
                  <th className="px-6 py-4 text-left text-sm text-black-700">From</th>
                  <th className="px-6 py-4 text-left text-sm text-black-700">To</th>
                  <th className="px-6 py-4 text-left text-sm text-black-700">Rate</th>
                  <th className="px-6 py-4 text-left text-sm text-black-700">Rate (Low Amount)</th>
                  <th className="px-6 py-4 text-left text-sm text-black-700">Low Amount Limit</th>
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
                      {renderCurrencyCell(rate.currency_from)}
                    </td>
                    <td className="px-6 py-4">
                      {renderCurrencyCell(rate.currency_to)}
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-medium text-black-400">
                        {parseFloat(rate.rate || 0).toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 6
                        })}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-black-600">
                        {rate.low_amount ? parseFloat(rate.low_amount).toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 6
                        }) : 'N/A'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-black-600">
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
          heading={`Exchange rate for`}
          currencyText={`${selectedRate.from} to ${selectedRate.to}`}
          selectedRate={selectedRate}
          closeModal={closeModal}
        />
      )}
    </div>
  );
}