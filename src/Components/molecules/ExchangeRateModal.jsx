// src/components/molecules/ExchangeRateModal.jsx
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { exchangeRateService } from '../../services/exchangeRateService';
import close from "../../assets/closesymbol.png";
import { getCurrencyIcon } from '../../utils/currencyIcons';
import Loader from '../atoms/Loader';
import Sparkline from '../atoms/Sparkline';
import { timeAgo } from '../../utils/timeAgo';
import { formatDateTime } from '../../utils/receiptShare';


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

  // Prefer the most authoritative history available from the returned payload.
  // History can exist at root, inside rate_details, or inside stored_rate depending on the response.
  const historyList =
    (detailedRate && (detailedRate.history || detailedRate.rate_details?.history || detailedRate.stored_rate?.history)) ||
    [];

  // Ensure history is sorted oldest -> newest
  const sortedHistory = (historyList || []).slice().sort((a, b) => new Date(a.recorded_at) - new Date(b.recorded_at));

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

  // derive small trend indicator from history
  const trend = (() => {
    if (!sortedHistory || sortedHistory.length < 2) return null;
    const first = parseFloat(sortedHistory[0].rate || 0);
    const last = parseFloat(sortedHistory[sortedHistory.length - 1].rate || 0);
    const diff = last - first;
    const pct = first === 0 ? 0 : (diff / Math.abs(first)) * 100;
    return { diff, pct, up: diff >= 0 };
  })();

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

            <Loader size="small" />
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
            <span className="font-bold text-lg flex items-center gap-2">
              <span className={trend?.up ? 'text-green-600' : 'text-red-500'}>{formatNumber(currentRate)}</span>
              {trend && (
                <span className={`text-sm font-semibold ${trend.up ? 'text-green-600' : 'text-red-500'} flex items-center gap-1 bg-white px-2 py-0.5 rounded-md shadow-sm`}> 
                  {trend.up ? (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="inline-block"><path d="M5 11l7-7 7 7" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"/></svg>
                  ) : (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="inline-block"><path d="M19 13l-7 7-7-7" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"/></svg>
                  )}
                  {Math.abs(trend.pct).toFixed(2)}%
                </span>
              )}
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

        {/* History Section */}
        <div className="mt-4">
          <h3 className="text-md font-semibold text-gray-700 mb-2">Rate history</h3>
          {/* Sparkline showing history trend */}
          <div className="flex items-center gap-3 mb-3">
            <div className="w-48 h-12 bg-white shadow rounded px-2 flex items-center justify-center">
              <Sparkline data={sortedHistory.map(i => parseFloat(i.rate || 0))} width={200} height={48} strokeWidth={3} />
            </div>
            <div className="text-sm text-gray-500 flex flex-col">
              <span className="text-xs">Latest</span>
              <span className="text-sm font-semibold">{sortedHistory.length > 0 ? timeAgo(sortedHistory[sortedHistory.length - 1].recorded_at) : 'No recent history'}</span>
            </div>
          </div>
          {historyList.length === 0 ? (
            <div className="text-sm text-gray-500">No historical records available</div>
          ) : (
            <div className="max-h-40 overflow-y-auto divide-y divide-gray-100 rounded-lg border border-gray-100 p-2 bg-white">
              {sortedHistory.map((item, idx) => (
                <div key={idx} className="py-2 px-2 flex justify-between items-start gap-4">
                  <div className="flex-1">
                    <div className="text-sm font-semibold text-gray-900">
                      {Number(item.rate || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
                    </div>
                    <div className="text-xs text-gray-500">Low amount: {item.low_amount || 'N/A'}</div>
                    <div className="text-xs text-gray-500">Limit: {item.low_amount_limit || 'N/A'}</div>
                    {/* Source removed per request - keep UI clean */}
                  </div>
                  <div className="text-xs text-gray-500 whitespace-nowrap" title={formatDateTime(item.recorded_at)}>
                    {item.recorded_at ? timeAgo(item.recorded_at) : '—'}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}