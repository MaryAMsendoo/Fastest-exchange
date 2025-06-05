import React, { useState } from 'react';
import Button from '../atoms/Button';
import ArrowUp from '../atoms/ArrowUp';
import usdFlag from "../../assets/USD.png";
import ugxFlag from "../../assets/uga.png";
import nigerianFlag from "../../assets/NG.png";
import swapSymbol from "../../assets/swapsymbol.png";


// Mock countries data - replace with your actual import
const countries = {
  USD: { flag: <img src={usdFlag} alt="US" />, name: 'United States', symbol: 'USD' },
  UGX: { flag: <img src={ugxFlag} alt='UGX' />, name: 'Uganda', symbol: 'UGX' },
  NG: { flag: <img src={nigerianFlag} alt='NG' />, name: 'Nigeria', symbol: 'NG' },
};

function CurrencySelector({ currency, onCurrencyChange, disabled = false }) {
  const [isOpen, setIsOpen] = useState(false);
  const currentCountry = countries[currency];

  const handleCurrencySelect = (currencyCode) => {
    onCurrencyChange(currencyCode);
    setIsOpen(false);
  };

  if (disabled) {
    return (
      <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2">
        <span className="text-lg">{currentCountry?.flag}</span>
        <span className="text-sm font-medium text-gray-700">{currency}</span>
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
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
          {Object.entries(countries).map(([code, country]) => (
            <button
              key={code}
              onClick={() => handleCurrencySelect(code)}
              className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 first:rounded-t-md last:rounded-b-md"
            >
              <span className="text-lg">{country.flag}</span>
              <div className="flex flex-col items-start">
                <span className="font-medium">{code}</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function TransferDetailsCard({
  initialSendAmount = 1,
  initialSendCurrency = 'USD',
  initialReceiveCurrency = 'UGX',
  exchangeRate = 0.00027,
  fees = 0.5,
  onContinue = () => { },
  className = ''
}) {
  const [sendAmount, setSendAmount] = useState(initialSendAmount);
  const [sendCurrency, setSendCurrency] = useState(initialSendCurrency);
  const [receiveCurrency, setReceiveCurrency] = useState(initialReceiveCurrency);

  // Calculate receive amount based on send amount and exchange rate
  const calculateReceiveAmount = () => {
    if (sendCurrency === 'USD' && receiveCurrency === 'UGX') {
      return (sendAmount / exchangeRate).toFixed(2);
    }
    // Add other currency conversion logic here
    return (sendAmount * 1336.13).toFixed(2); // Default for demo
  };

  const formatAmount = (value) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  };

  const receiveAmount = calculateReceiveAmount();

  return (
    <div className={`bg-white overflow-x-hidden rounded-lg py-6 md:mx-0 max-w-md mx-auto ${className}`}>
      {/* You are Sending Section */}
      <div className="mb-6 bg-gray-100 rounded-lg p-4">
        <div className="text-sm text-gray-600 mb-3">You are Sending</div>
        <div className="flex items-center gap-2 mb-4 flex-wrap">
          <input
            type="text"
            value={sendAmount}
            onChange={(e) => setSendAmount(parseFloat(e.target.value) || 0)}
            className="text-3xl font-[500] text-gray-900 bg-transparent border-none outline-none flex-1 min-w-[0]"
            min="0"
            step="0.01"
          />
          <CurrencySelector
            currency={sendCurrency}
            onCurrencyChange={setSendCurrency}
          />
        </div>

      </div>

      {/* Exchange Rate Info */}
      <div className="flex items-center mb-6">
        <div className="flex items-center gap-4">
          <div className="w-6 h-7 rounded-full flex items-center justify-center">
            <img src={swapSymbol} alt="swap" />
          </div>
          <div className="text-sm text-gray-600">
            <div>Fees: {fees} {sendCurrency}</div>
            <div>Rate: 1 {receiveCurrency} = {exchangeRate} {sendCurrency}</div>
          </div>
        </div>
      </div>

      {/* Beneficiary will Receive Section */}
      <div className="bg-gray-100 rounded-lg p-4 mb-6">
        <div className="text-sm text-gray-600 mb-2">Beneficiary will Receive</div>
        <div className="flex items-center justify-between">
          <div className="text-2xl font-[500] text-gray-900">
            {formatAmount(receiveAmount)}
          </div>
          <CurrencySelector
            currency={receiveCurrency}
            onCurrencyChange={setReceiveCurrency}
          />
        </div>
      </div>

      {/* Continue Button */}
      <Button onClick={onContinue} label='Continue' image={<ArrowUp />} />
    </div>
  );
}
