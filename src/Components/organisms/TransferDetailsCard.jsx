// src/components/TransferDetailsCard.js (updated with currency filtering)
import React, { useState, useEffect } from 'react';
import Button from '../atoms/Button';
import ArrowUp from '../atoms/ArrowUp';
import usdFlag from "../../assets/USD.png";
import ugxFlag from "../../assets/uga.png";
import nigerianFlag from "../../assets/NG.png";
import swapSymbol from "../../assets/swapsymbol.png";
import { useSwap } from '../context/SwapContext';

const countries = {
  USD: { flag: <img src={usdFlag} alt="US" />, name: 'United States', symbol: 'USD' },
  UGX: { flag: <img src={ugxFlag} alt='UGX' />, name: 'Uganda', symbol: 'UGX' },
  NG: { flag: <img src={nigerianFlag} alt='NG' />, name: 'Nigeria', symbol: 'NG' },
};

function CurrencySelector({ 
  currency, 
  onCurrencyChange, 
  disabled = false, 
  excludeCurrency = null // New prop to exclude a specific currency
}) {
  const [isOpen, setIsOpen] = useState(false);
  const currentCountry = countries[currency];

  // Filter out the excluded currency from available options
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
  const { conversion, calculateConversion, loading } = useSwap();
  const [sendAmount, setSendAmount] = useState(conversion.amountSent || 1);
  const [sendCurrency, setSendCurrency] = useState(conversion.currencyFrom || 'USD');
  const [receiveCurrency, setReceiveCurrency] = useState(conversion.currencyTo || 'UGX');

  // Handle currency swap
  const handleSwapCurrencies = () => {
    const tempSendCurrency = sendCurrency;
    const tempReceiveCurrency = receiveCurrency;
    
    setSendCurrency(tempReceiveCurrency);
    setReceiveCurrency(tempSendCurrency);
  };

  // Handle currency changes with validation
  const handleSendCurrencyChange = (newCurrency) => {
    setSendCurrency(newCurrency);
    
    // If the receive currency is the same as the new send currency,
    // automatically switch it to a different one
    if (receiveCurrency === newCurrency) {
      const availableOptions = Object.keys(countries).filter(code => code !== newCurrency);
      if (availableOptions.length > 0) {
        setReceiveCurrency(availableOptions[0]);
      }
    }
  };

  const handleReceiveCurrencyChange = (newCurrency) => {
    setReceiveCurrency(newCurrency);
    
    // If the send currency is the same as the new receive currency,
    // automatically switch it to a different one
    if (sendCurrency === newCurrency) {
      const availableOptions = Object.keys(countries).filter(code => code !== newCurrency);
      if (availableOptions.length > 0) {
        setSendCurrency(availableOptions[0]);
      }
    }
  };

  useEffect(() => {
    // Recalculate when currencies or amount changes
    if (sendAmount > 0) {
      const timeoutId = setTimeout(() => {
        calculateConversion(sendAmount, sendCurrency, receiveCurrency);
      }, 500);

      return () => clearTimeout(timeoutId);
    }
  }, [sendAmount, sendCurrency, receiveCurrency, calculateConversion]);

  const formatAmount = (value) =>
    new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);

  const handleContinue = () => {
    onContinue();
  };

  return (
    <div className={`bg-white overflow-x-hidden rounded-lg py-6 md:mr-20 max-w-full mx-auto ${className}`}>
      {/* You are Sending */}
      <div className="mb-6 bg-gray-100 rounded-lg p-4">
        <div className="text-sm text-gray-600 mb-3">You are Sending</div>
        <div className="flex items-center gap-2 mb-4 flex-wrap">
          <input
            type="number"
            value={sendAmount}
            onChange={(e) => setSendAmount(parseFloat(e.target.value) || '')}
            className="text-3xl font-[500] text-gray-900 bg-transparent border-none outline-none flex-1 min-w-[0]"
            min="0"
            step="0.01"
          />
          <CurrencySelector
            currency={sendCurrency}
            onCurrencyChange={handleSendCurrencyChange}
            excludeCurrency={receiveCurrency} // Exclude the receiving currency
          />
        </div>
      </div>

      {/* Exchange Rate Info */}
      <div className="flex items-center mb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={handleSwapCurrencies}
            className="w-20 h-20 flex items-center justify-center hover:rounded-full cursor-pointer hover:bg-gray-100 transition-colors duration-200"
            title="Swap currencies"
          >
            <img src={swapSymbol} alt="swap" className="w-10 h-32" />
          </button>
          {conversion.rate && (
            <div className="text-sm text-gray-600">
              {/* <div>Fees: {conversion.fees} {sendCurrency}</div> */}
              <div>Rate: 1 {sendCurrency} = {conversion.rate} {receiveCurrency}</div>
            </div>
          )}
        </div>
      </div>

      {/* Beneficiary will Receive */}
      <div className="bg-gray-100 rounded-lg p-4 mb-6">
        <div className="text-sm text-gray-600 mb-2">Beneficiary will Receive</div>
        <div className="flex items-center justify-between">
          <div className="text-2xl font-[500] text-gray-900">
            {loading ? 'Calculating...' : formatAmount(conversion.amountReceived || 0)}
          </div>
          <CurrencySelector
            currency={receiveCurrency}
            onCurrencyChange={handleReceiveCurrencyChange}
            excludeCurrency={sendCurrency} // Exclude the sending currency
          />
        </div>
      </div>

      <div className='md:w-md'>
        <Button
          onClick={handleContinue}
          label="Continue"
          image={<ArrowUp />}
          disabled={!conversion.amountReceived || conversion.amountReceived <= 0}
        />
      </div>
    </div>
  );
}