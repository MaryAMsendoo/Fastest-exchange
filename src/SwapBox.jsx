/** @format */
import React, { useState } from "react";
import { ArrowRightLeft, ChevronDown } from "lucide-react";
import { FaRocket } from "react-icons/fa";
import Button from "./Components/atoms/Button";
import arrowrotate from './assets/arrowrotate.png'

// Dummy currency list
const currencies = [
  { code: "USD", label: "USD", flag: "https://flagcdn.com/us.svg" },
  { code: "UGX", label: "UGX", flag: "https://flagcdn.com/ug.svg" },
  { code: "NGN", label: "NGN", flag: "https://flagcdn.com/ng.svg" },
  { code: "KES", label: "KES", flag: "https://flagcdn.com/ke.svg" },
];

const SwapBox = () => {
  const [amount, setAmount] = useState(1);
  const [fromCurrency, setFromCurrency] = useState("USD");
  const [toCurrency, setToCurrency] = useState("UGX");
  const [showFromDropdown, setShowFromDropdown] = useState(false);
  const [showToDropdown, setShowToDropdown] = useState(false);

  const exchangeRate = 3663.13;
  const fee = 5;
  const result = amount * exchangeRate;

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      amount,
      from: fromCurrency,
      to: toCurrency,
    };
    console.log("Sending swap request to API:", payload);
  };

  const selectCurrency = (code, type) => {
    if (type === "from") {
      setFromCurrency(code);
      setShowFromDropdown(false);
    } else {
      setToCurrency(code);
      setShowToDropdown(false);
    }
  };

  return (
    <>
      <div
        className="w-[455px] 
    h-[114px] 
 "
      >
        <form
          onSubmit={handleSubmit}
          className="
      max-w-[568px]  bg-white p-6 space-y-4 "
        >
          <h1 className="text-3xl text-blue-950 font-bold ">Swap</h1>
          {/* You Are Sending */}
          <div>
            <label className="text-sm text-gray-500 block">
              You are Sending
            </label>
            <div className="flex items-center justify-between bg-[#F5F7FA] px-4 py-2 rounded-lg relative ">
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="bg-transparent text-lg font-medium outline-none w-[368px] py-2"
                min={1}
              />
              <div
                className="flex items-center space-x-2 text-sm font-medium text-gray-800 cursor-pointer relative"
                onClick={() => setShowFromDropdown(!showFromDropdown)}
              >
                <img
                  src={currencies.find((c) => c.code === fromCurrency)?.flag}
                  alt={fromCurrency}
                  className="w-5 h-5 rounded-full"
                />
                <span>{fromCurrency}</span>
                <ChevronDown className="w-4 h-4 text-gray-400" />
                {showFromDropdown && (
                  <div className="absolute top-10 right-0 bg-white border shadow rounded w-32 z-10">
                    {currencies.map((c) => (
                      <div
                        key={c.code}
                        onClick={() => selectCurrency(c.code, "from")}
                        className="flex items-center px-3 py-2 hover:bg-gray-50 cursor-pointer space-x-2"
                      >
                        <img src={c.flag} alt={c.code} className="w-4 h-4" />
                        <span>{c.code}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="flex items-center justify-center">
            <div className="bg-[#002455] text-white p-2 rounded-full">
              <ArrowRightLeft className="w-4 h-4" />
            </div>
          </div>

          {/* Beneficiary Will Receive */}
          <div>
            <label className="text-sm text-gray-500 block ">
              Beneficiary will Receive
            </label>
            <div className="flex items-center justify-between bg-[#F5F7FA] px-4 py-4 rounded-lg relative  max-w-[568px] ">
              <input
                type="text"
                value={result.toFixed(2)}
                readOnly
                className="bg-transparent text-lg font-medium outline-none w-full"
              />
              <div
                className="flex items-center space-x-2 text-sm font-medium text-gray-800 cursor-pointer relative"
                onClick={() => setShowToDropdown(!showToDropdown)}
              >
                <img
                  src={currencies.find((c) => c.code === toCurrency)?.flag}
                  alt={toCurrency}
                  className="w-5 h-5 rounded-full"
                />
                <span>{toCurrency}</span>
                <ChevronDown className="w-4 h-4 text-gray-400" />
                {showToDropdown && (
                  <div className="absolute top-10 right-0 bg-white border shadow rounded w-32 z-10">
                    {currencies.map((c) => (
                      <div
                        key={c.code}
                        onClick={() => selectCurrency(c.code, "to")}
                        className="flex items-center px-3 py-2 hover:bg-gray-50 cursor-pointer space-x-2"
                      >
                        <img src={c.flag} alt={c.code} className="w-4 h-4" />
                        <span>{c.code}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Exchange Info */}
          <div className="text-xs text-gray-500">
            <p>
              1 {toCurrency} = {(1 / exchangeRate).toFixed(5)} {fromCurrency}
            </p>
            <p>
              1 {fromCurrency} = {exchangeRate.toFixed(2)} {toCurrency}
            </p>
          </div>

          {/* Fee */}
          <div className="text-sm text-gray-600">Fee = ${fee}</div>

          {/* Submit */}
          <Button image={<img src={arrowrotate} alt='Next'/>} buttonVariant='primary' type='submit' />
        </form>
      </div>
    </>
  );
};

export default SwapBox;
