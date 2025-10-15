// src/components/molecules/ExchangeRateModal.jsx
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { exchangeRateService } from '../../services/exchangeRateService';
import Loading from '../atoms/Loading';
import close from "../../assets/closesymbol.png";
import { getCurrencyIcon } from '../../utils/currencyIcons';

const ANIMATION_DURATION = 220;

export default function ExchangeRateModal({ heading, currencyText, closeModal, selectedRate }) {
  const [detailedRate, setDetailedRate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isVisible, setIsVisible] = useState(false);
  const closeTimeoutRef = useRef(null);

  useEffect(() => {
    const frameId = requestAnimationFrame(() => setIsVisible(true));
    return () => {
      cancelAnimationFrame(frameId);
      if (closeTimeoutRef.current) {
        clearTimeout(closeTimeoutRef.current);
      }
    };
  }, []);

  const handleClose = useCallback(() => {
    setIsVisible(false);
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
    }

    closeTimeoutRef.current = setTimeout(() => {
      closeModal?.();
    }, ANIMATION_DURATION);
  }, [closeModal]);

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
      handleClose();
    }
  };

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        handleClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleClose]);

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

  const renderCurrencyBadge = (currency) => {
    const trimmed = currency?.trim() || '';
    const normalized = trimmed.toUpperCase();
    const icon = getCurrencyIcon(normalized);

    return (
      <div className='flex gap-2 items-center'>
        {icon ? (
          <img src={icon} alt={`${normalized} icon`} className="w-6 h-6 rounded-full" />
        ) : (
          <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-xs font-semibold text-gray-600">
            {normalized.slice(0, 1) || '?'}
          </div>
        )}
        <p>{trimmed || 'N/A'}</p>
      </div>
    );
  };

  return (
    <div 
      className={`fixed inset-0 z-50 flex items-center justify-center px-4 bg-[#00000080] transition-opacity duration-200 ease-out ${
        isVisible ? 'opacity-100' : 'opacity-0'
      }`}
      role="dialog"
      aria-modal="true"
      onClick={handleBackdropClick}
    >
      <div
        className={`bg-white relative w-full max-w-md p-6 rounded-2xl shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto transition-all duration-200 ease-out ${
          isVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-6 scale-95 pointer-events-none'
        }`}
      >
        {/* Close Button */}
        <button
          onClick={handleClose}
          className='absolute right-4 top-4 cursor-pointer p-1 rounded-full hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#002455]'
          aria-label="Close modal"
        >
          <img src={close} alt="close" className='w-6 h-6' />
        </button>
        
        {/* Header */}
        <div className="text-center flex flex-col items-center justify-center leading-[1.5] pt-2 text-[var(--primary-color)]">
          <h2 className="text-xl md:text-4xl font-bold leading-[1.5] text-[#002455]">{heading}</h2>
          <h2 className="text-xl md:text-4xl font-bold leading-[1.5] text-[#002455]">{currencyText}</h2>
          <div className='flex gap-4 text-[1rem] pt-3 text-[#555D68]'>
            {renderCurrencyBadge(selectedRate?.from)}
            <p>&#x2192;</p>
            {renderCurrencyBadge(selectedRate?.to)}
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
        {/* <div className="bg-blue-50 p-4 rounded-lg">
          <h4 className="font-semibold text-blue-800 mb-2">Information</h4>
          <ul className="text-xs text-blue-600 space-y-1">
            <li>• Rates update every 5 minutes</li>
            <li>• Low amount rates apply below {formatNumber(minAmount, 2, 2)}</li>
            <li>• Contact support for large transactions</li>
          </ul>
        </div> */}

        {/* Action Buttons */}
        {/* <div className="flex justify-center space-x-4 pt-4">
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
        </div> */}
      </div>
    </div>
  );
}