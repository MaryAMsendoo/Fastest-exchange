// src/components/molecules/ExchangeRateModal.js
import React, { useState, useEffect } from 'react';
import { exchangeRateService } from '../../services/exchangeRateService';
import Loading from '../atoms/Loading';
import close from "../../assets/closesymbol.png";
import usdIcon from "../../assets/USD.png";
import ugx from '../../assets/ugx.png';

export default function ExchangeRateModal({ heading, closeModal, selectedRate }) {
  const [detailedRate, setDetailedRate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDetailedRate = async () => {
      if (!selectedRate?.from || !selectedRate?.to) return;
      
      try {
        setLoading(true);
        setError(null);
        const params = {
          from_currency: selectedRate.from,
          to_currency: selectedRate.to
        };
        const response = await exchangeRateService.getCurrentRate(params);
        setDetailedRate(response.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch real-time rate');
      } finally {
        setLoading(false);
      }
    };

    fetchDetailedRate();
  }, [selectedRate]);

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      closeModal();
    }
  };

  // Use real-time data if available, otherwise fallback to selectedRate
  const currentRate = detailedRate?.rate || selectedRate?.rate || '0.00';
  const lowRate = detailedRate?.low_amount || selectedRate?.lowRate || '0.00';
  const minAmount = detailedRate?.low_amount_limit || selectedRate?.minAmount || '0.00';

  // Format numbers properly
  const formatNumber = (value, minDigits = 2, maxDigits = 6) => {
    const numValue = parseFloat(value || 0);
    if (isNaN(numValue)) return '0.00';
    
    return numValue.toLocaleString(undefined, {
      minimumFractionDigits: minDigits,
      maximumFractionDigits: maxDigits
    });
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#00000080] bg-opacity-50 px-4"
      onClick={handleBackdropClick}
    >
      <div className="bg-white relative w-full max-w-md p-6 rounded-2xl shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={closeModal}
          className='absolute right-4 top-4 cursor-pointer p-1 rounded-full hover:bg-gray-100'
          aria-label="Close modal"
        >
          <img src={close} alt="close" className='w-6 h-6' />
        </button>
        
        {/* Header */}
        <div className="text-center flex flex-col items-center justify-center leading-[1.5] pt-2 text-[var(--primary-color)]">
          <h2 className="text-xl md:text-2xl font-bold leading-[1.5] text-[#002455]">{heading}</h2>
          <div className='flex gap-4 text-[1rem] pt-3 text-[#555D68]'>
            <div className='flex gap-2 items-center'>
              <img src={usdIcon} alt="usa" className="w-6 h-6" />
              <p>{selectedRate?.from || 'USD'}</p>
            </div>
            <p>&#x2192;</p>
            <div className='flex gap-2 items-center'>
              <p>{selectedRate?.to || 'UGX'}</p>
              <img src={ugx} alt="ugx" className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center py-4 items-center">
            <Loading size="small" />
            <span className="ml-2 text-gray-600">Loading real-time data...</span>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded mb-4">
            <p className="text-sm">Could not fetch real-time rates</p>
          </div>
        )}

        {/* Rate Information */}
        <div className='flex gap-2 text-gray-600 font-[400] p-6 flex-col text-[.9rem] bg-gray-100 rounded-lg'>
          <div className='flex justify-between items-center py-2 border-b border-gray-200'>
            <span className="font-semibold">Current Rate</span>
            <span className="font-bold text-green-600 text-lg">
              {formatNumber(currentRate)}
            </span>
          </div>
          
          <div className='flex justify-between items-center py-2 border-b border-gray-200'>
            <span className="font-semibold">Low Amount Rate</span>
            <span className="font-medium text-blue-600">
              {formatNumber(lowRate)}
            </span>
          </div>
          
          <div className='flex justify-between items-center py-2'>
            <span className="font-semibold">Minimum Amount</span>
            <span className="font-medium text-purple-600">
              {formatNumber(minAmount, 2, 2)}
            </span>
          </div>

          {/* Last Updated Time */}
          {detailedRate && (
            <div className="mt-4 pt-2 border-t border-gray-200">
              <p className="text-xs text-gray-500 text-center">
                Last updated: {new Date().toLocaleTimeString()}
              </p>
            </div>
          )}
        </div>

        {/* Additional Information */}
        <div className="bg-blue-50 p-4 rounded-lg">
          <h4 className="font-semibold text-blue-800 mb-2">Information</h4>
          <ul className="text-xs text-blue-600 space-y-1">
            <li>• Rates update every 5 minutes</li>
            <li>• Low amount rates apply below {formatNumber(minAmount, 2, 2)}</li>
            <li>• Contact support for large transactions</li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-center space-x-4 pt-4">
          <button
            onClick={closeModal}
            className="px-6 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
          >
            Close
          </button>
          <button
            onClick={() => {
              // Navigate to swap page with selected currencies
              window.location.href = `/swap?from=${selectedRate.from}&to=${selectedRate.to}`;
            }}
            className="px-6 py-2 bg-[var(--primary-color)] text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Exchange Now
          </button>
        </div>
      </div>
    </div>
  );
}