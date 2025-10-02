// src/components/TransferDetailsCard.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../atoms/Button';
import ArrowUp from '../atoms/ArrowUp';
import usdFlag from "../../assets/USD.png";
import ugxFlag from "../../assets/uga.png";
import nigerianFlag from "../../assets/NG.png";
import swapSymbol from "../../assets/swapsymbol.png";
import { useSwap } from '../../context/SwapContext';

const countries = {
  USD: { flag: <img src={usdFlag} alt="US" />, name: 'United States', symbol: 'USD' },
  UGX: { flag: <img src={ugxFlag} alt='UGX' />, name: 'Uganda', symbol: 'UGX' },
  NGN: { flag: <img src={nigerianFlag} alt='NGN' />, name: 'Nigeria', symbol: 'NGN' },
};

function CurrencySelector({
  currency,
  onCurrencyChange,
  disabled = false,
  excludeCurrency = null
}) {
  const [isOpen, setIsOpen] = useState(false);
  const currentCountry = countries[currency];

  const availableCurrencies = Object.entries(countries).filter(
    ([code]) => code !== excludeCurrency
  );

  const handleCurrencySelect = (currencyCode) => {
    onCurrencyChange(currencyCode);
    setIsOpen(false);
  };

  if (disabled) {
    return (
      <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-6 p4-2">
        <span className="text-lg">{currentCountry?.flag}</span>
        <span className="text-sm font-medium text-gray-700">{currency}</span>
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-6 py-4 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
        disabled={disabled}
      >
        <span className="text-lg">{currentCountry?.flag}</span>
        <span>{currency}</span>
        <svg
          className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-48 bg-white border border-gray-200 rounded-md shadow-lg z-10">
          {availableCurrencies.map(([code, country]) => (
            <button
              key={code}
              onClick={() => handleCurrencySelect(code)}
              className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 first:rounded-t-md last:rounded-b-md"
            >
              <span className="text-lg">{country.flag}</span>
              <span className="font-medium">{code}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function TransferDetailsCard({
  onContinue = () => { },
  className = ''
}) {
  const {
    conversion,
    calculateConversionDebounced,
    loading,
    rateError,
    refreshRate,
    clearError,
    initialize,
    updateConversion
  } = useSwap();

  const navigate = useNavigate();

  // Use conversion data directly from context
  const sendAmount = conversion.amountSent;
  const sendCurrency = conversion.currencyFrom;
  const receiveCurrency = conversion.currencyTo;

  const [initialized, setInitialized] = useState(false);

  // Initialize on component mount
  useEffect(() => {
    const init = async () => {
      await initialize();
      setInitialized(true);
    };
    init();
  }, [initialize]);

  // Clear error when currencies change
  useEffect(() => {
    clearError();
  }, [sendCurrency, receiveCurrency, clearError]);

  // Initial calculation after initialization
  useEffect(() => {
    if (initialized && sendAmount > 0) {
      calculateConversionDebounced(sendAmount, sendCurrency, receiveCurrency, 100);
    }
  }, [initialized, sendAmount, sendCurrency, receiveCurrency, calculateConversionDebounced]);

  // Handle currency swap
  const handleSwapCurrencies = () => {
    calculateConversionDebounced(sendAmount, receiveCurrency, sendCurrency);
  };

  // Handle currency changes
  const handleSendCurrencyChange = (newCurrency) => {
    clearError();
    if (receiveCurrency === newCurrency) {
      const availableOptions = Object.keys(countries).filter(code => code !== newCurrency);
      if (availableOptions.length > 0) {
        calculateConversionDebounced(sendAmount, newCurrency, availableOptions[0]);
      }
    } else {
      calculateConversionDebounced(sendAmount, newCurrency, receiveCurrency);
    }
  };

  const handleReceiveCurrencyChange = (newCurrency) => {
    clearError();
    if (sendCurrency === newCurrency) {
      const availableOptions = Object.keys(countries).filter(code => code !== newCurrency);
      if (availableOptions.length > 0) {
        calculateConversionDebounced(sendAmount, availableOptions[0], newCurrency);
      }
    } else {
      calculateConversionDebounced(sendAmount, sendCurrency, newCurrency);
    }
  };

  // Handle amount change
  const handleAmountChange = (value) => {
    const amount = parseFloat(value) || 0;
    
    if (amount > 0) {
      calculateConversionDebounced(amount, sendCurrency, receiveCurrency);
    } else {
      clearError();
      updateConversion({
        amountSent: 0,
        amountReceived: 0,
        rate: 0,
        fees: 0,
        totalAmount: 0
      });
    }
  };

  // Format amount with proper currency formatting
  const formatAmount = (value) => {
    if (!value || value <= 0) return '0.00';
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const formatRate = (rate) => {
    if (!rate || rate <= 0) return '0.00';
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 6,
    }).format(rate);
  };

  const handleContinue = () => {
    if (conversion.amountReceived > 0 && conversion.rate > 0) {
      navigate('/dashboard/swap/delivery-method');
      onContinue();
    }
  };

  // Check if continue button should be enabled
  const isContinueEnabled = !loading &&
    conversion.amountReceived > 0 &&
    conversion.rate > 0;

  if (!initialized) {
    return (
      <div className={`bg-white overflow-x-hidden rounded-lg py-6 md:mr-20 max-w-full mx-auto ${className}`}>
        <div className="flex justify-center items-center py-8">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="ml-2 text-gray-600">Loading currencies...</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white overflow-x-hidden rounded-lg py-6 md:mr-20 max-w-full mx-auto ${className}`}>
      {/* Error Display */}
      {rateError && (
        <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
          <div className="flex justify-between items-center">
            <span className="flex-1">{rateError}</span>
            <button
              onClick={refreshRate}
              className="ml-2 px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700 whitespace-nowrap"
              disabled={loading}
            >
              {loading ? 'Retrying...' : 'Retry'}
            </button>
          </div>
        </div>
      )}

      {/* You are Sending */}
      <div className="mb-6 bg-gray-100 rounded-lg p-4">
        <div className="text-sm text-gray-600 mb-3">You are Sending</div>
        <div className="flex items-center gap-2 mb-4 flex-wrap">
          <input
            type="number"
            value={sendAmount}
            onChange={(e) => handleAmountChange(e.target.value)}
            className="text-3xl font-[500] text-gray-900 bg-transparent border-none outline-none flex-1 min-w-[0]"
            min="0"
            step="0.01"
            placeholder="0.00"
            disabled={loading}
          />
          <CurrencySelector
            currency={sendCurrency}
            onCurrencyChange={handleSendCurrencyChange}
            excludeCurrency={receiveCurrency}
            disabled={loading}
          />
        </div>
        {sendAmount <= 0 && (
          <p className="text-red-500 text-sm mt-1">Please enter an amount greater than 0</p>
        )}
      </div>

      {/* Exchange Rate Info */}
      <div className="flex items-center mb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={handleSwapCurrencies}
            className="w-20 h-20 flex items-center justify-center hover:rounded-full cursor-pointer hover:bg-gray-100 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Swap currencies"
            disabled={loading}
          >
            <img src={swapSymbol} alt="swap" className="w-10 h-32" />
          </button>
          <div className="text-sm text-gray-600">
            {loading ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                Loading rates...
              </div>
            ) : conversion.rate > 0 ? (
              <>
                <div className="font-medium">Rate: 1 {sendCurrency} = {formatRate(conversion.rate)} {receiveCurrency}</div>
                {conversion.fees > 0 && (
                  <div className="text-xs text-gray-500 mt-1">
                    Fees: {formatAmount(conversion.fees)} {sendCurrency}
                  </div>
                )}
                {conversion.provider && conversion.provider !== 'system' && (
                  <div className="text-xs text-gray-400 mt-1">
                    Rate provided by {conversion.provider}
                  </div>
                )}
              </>
            ) : (
              <div className="text-gray-500">Enter amount to see rate</div>
            )}
          </div>
        </div>
      </div>

      {/* Beneficiary will Receive */}
      <div className="bg-gray-100 rounded-lg p-4 mb-6">
        <div className="text-sm text-gray-600 mb-2">Beneficiary will Receive</div>
        <div className="flex items-center justify-between">
          <div className="text-2xl font-[500] text-gray-900">
            {loading ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                Calculating...
              </div>
            ) : (
              formatAmount(conversion.amountReceived)
            )}
          </div>
          <CurrencySelector
            currency={receiveCurrency}
            onCurrencyChange={handleReceiveCurrencyChange}
            excludeCurrency={sendCurrency}
            disabled={loading}
          />
        </div>
        {conversion.amountReceived > 0 && !loading && (
          <div className="text-xs text-gray-500 mt-2">
            Total before fees: {formatAmount(conversion.totalAmount)} {receiveCurrency}
          </div>
        )}
      </div>

      {/* Swap Summary */}
      <div className="mb-6 p-4 bg-blue-50 rounded-lg">
        <h3 className="font-semibold text-gray-700 mb-2">Swap Summary</h3>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div>You send: <span className="font-semibold">{formatAmount(conversion.amountSent)} {sendCurrency}</span></div>
          <div>They receive: <span className="font-semibold">{formatAmount(conversion.amountReceived)} {receiveCurrency}</span></div>
          <div>Exchange rate: <span className="font-semibold">1 {sendCurrency} = {formatRate(conversion.rate)} {receiveCurrency}</span></div>
          <div>Fees: <span className="font-semibold">{formatAmount(conversion.fees)} {sendCurrency}</span></div>
        </div>
      </div>

      <div className='md:w-md'>
        <Button
          onClick={handleContinue}
          label={loading ? "Calculating..." : "Continue to Delivery"}
          image={!loading && <ArrowUp />}
          disabled={!isContinueEnabled}
        />
        {!isContinueEnabled && !loading && (
          <p className="text-red-500 text-sm mt-2 text-center">
            Please enter a valid amount to continue
          </p>
        )}
      </div>
    </div>
  );
}