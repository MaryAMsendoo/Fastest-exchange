import React, { useState } from 'react';
import CurrencySelector from '../molecules/CurrencySelector';
import Button from '../atoms/Button';
import Icon from '../atoms/Icon';

const SwapForm = () => {
  // Sample currencies
  const currencies = [
    {
      code: 'USD',
      symbol: '$',
      rates: ['1 USD = 0.000227 UGX', 'USD = 36433 UGX']
    },
    {
      code: 'UGX',
      symbol: 'Ush',
      rates: []
    }
  ];

  const [fromAmount, setFromAmount] = useState('1');
  const [toAmount, setToAmount] = useState('1336.13');
  const [fromCurrency, setFromCurrency] = useState(currencies[0]);
  const [toCurrency, setToCurrency] = useState(currencies[1]);
  const [fee, setFee] = useState('$5');

  const handleFromAmountChange = (value) => {
    setFromAmount(value);
    // In a real application, this would call an API to get the converted amount
    // For demonstration, we'll use a simple calculation
    const convertedAmount = parseFloat(value) * 1336.13;
    setToAmount(convertedAmount.toFixed(2));
  };

  const handleSwapCurrencies = () => {
    const tempCurrency = fromCurrency;
    setFromCurrency(toCurrency);
    setToCurrency(tempCurrency);
    
    const tempAmount = fromAmount;
    setFromAmount(toAmount);
    setToAmount(tempAmount);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <CurrencySelector
        label="You are Sending"
        value={fromAmount}
        onChange={handleFromAmountChange}
        currency={fromCurrency}
        onCurrencyChange={setFromCurrency}
        currencies={currencies}
      />
      
      <div className="relative flex justify-center my-4">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-300"></div>
        </div>
        <div className="relative z-10">
          <button 
            className="bg-white rounded-full p-2 border border-gray-300 hover:bg-gray-50"
            onClick={handleSwapCurrencies}
          >
            <Icon name="swap" size="sm" color="primary" />
          </button>
        </div>
      </div>
      
      <CurrencySelector
        label="Beneficiary will Receive"
        value={toAmount}
        onChange={setToAmount}
        currency={toCurrency}
        onCurrencyChange={setToCurrency}
        currencies={currencies}
        readOnly={true}
      />
      
      <div className="mt-4 mb-6 text-sm text-gray-600">
        Fee = {fee}
      </div>
      
      <Button 
        variant="primary" 
        className="w-full flex items-center justify-center"
        size="lg"
        icon={<Icon name="arrow-right" size="sm" color="white" />}
      >
        Continue
      </Button>
    </div>
  );
};

export default SwapForm;