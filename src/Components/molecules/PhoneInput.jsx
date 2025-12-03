import React, { useState, useRef, useEffect } from 'react';
import countries from '../Countries'; // Array of country objects with { name, code, dial_code, flag }

const PhoneInput = ({ value, onChange, onBlur, error, country }) => { // Add 'country' prop here
  const [selectedCountry, setSelectedCountry] = useState(countries[0]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [phoneValue, setPhoneValue] = useState(value || '');
  const dropdownRef = useRef(null);
  
  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Update internal state when prop value changes
  useEffect(() => {
    if (value !== undefined && value !== phoneValue) {
      setPhoneValue(value);
    }
  }, [value]);

  // ADD THIS NEW useEffect TO HANDLE COUNTRY PROP CHANGES
  useEffect(() => {
    if (country) {
      // Find the country in your countries array
      const foundCountry = countries.find(c => c.code === country || c.name === country);
      if (foundCountry) {
        setSelectedCountry(foundCountry);
      }
    }
  }, [country]); // This will run when the 'country' prop changes

  const handleSelectCountry = (country) => {
    setSelectedCountry(country);
    setShowDropdown(false);
  };

  const handlePhoneChange = (e) => {
    const newValue = e.target.value;
    setPhoneValue(newValue);
    
    // Call parent onChange if provided
    if (onChange) {
      onChange(newValue);
    }
  };

  const handleInputBlur = (e) => {
    if (onBlur) {
      onBlur(e);
    }
  };

  return (
    <div className="relative w-full text-[.8rem] text-gray-500">
      <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
      <div className={`flex items-center w-full border ${error ? 'border-red-500' : 'border-gray-200'} w-sm rounded bg-[#F7F7F7]`}>
        {/* Country Selector */}
        <div 
          ref={dropdownRef}
          className="relative"
        >
          <div
            onClick={() => setShowDropdown(prev => !prev)}
            className="flex items-center h-10 px-3 cursor-pointer border-r border-gray-200"
          >
            <img
              src={selectedCountry.flag}
              alt={selectedCountry.code}
              className="w-5 h-4 mr-2"
            />
            <span>{selectedCountry.dial_code}</span>
          </div>
          
          {/* Dropdown */}
          {showDropdown && (
            <div className="absolute top-full left-0 mt-1 w-64 max-h-60 overflow-y-auto bg-white border border-gray-200 rounded shadow-lg z-10">
              {countries.map((country) => (
                <div
                  key={country.code}
                  onClick={() => handleSelectCountry(country)}
                  className="flex items-center px-4 py-2 hover:bg-gray-100 cursor-pointer"
                >
                  <img
                    src={country.flag}
                    alt={country.code}
                    className="w-6 h-4 mr-2"
                  />
                  <span>{country.name}</span>
                  <span className="ml-auto text-gray-600">{country.dial_code}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        
        {/* Phone Input */}
        <input
          type="tel"
          value={phoneValue}
          onChange={handlePhoneChange}
          onBlur={handleInputBlur}
          className="flex-grow text-[.8rem] text-gray-500 h-10 px-3 outline-none"
          placeholder="Phone number"
        />
      </div>
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
};

export default PhoneInput;