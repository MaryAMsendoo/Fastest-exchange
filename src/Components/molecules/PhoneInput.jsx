import React, { useState, useRef, useEffect } from 'react';
import countries from '../Countries'; 

const PhoneInput = ({ 
  value = '', 
  onChange, 
  onBlur, 
  error, 
  country, 
  presetCountryCode,  
  disabled = false
}) => {
  const [selectedCountry, setSelectedCountry] = useState(countries[0]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [displayValue, setDisplayValue] = useState('');
  const dropdownRef = useRef(null);
  
  // Initialize selected country
  useEffect(() => {
    if (country) {
      const foundCountry = countries.find(c => c.code === country || c.name === country);
      if (foundCountry) {
        setSelectedCountry(foundCountry);
      }
    } else if (presetCountryCode) {
      const foundCountry = countries.find(c => 
        c.code === presetCountryCode || 
        c.dial_code === presetCountryCode
      );
      if (foundCountry) {
        setSelectedCountry(foundCountry);
      }
    }
  }, [country, presetCountryCode]);

  // Format the display value when value changes
  useEffect(() => {
    if (!value) {
      setDisplayValue('');
      return;
    }
    
    // Check if value already has a country code
    const matchingCountry = countries.find(c => value.startsWith(c.dial_code));
    
    if (matchingCountry) {
      // Extract local number
      const localNumber = value.substring(matchingCountry.dial_code.length);
      
      // Format for display
      const formatted = formatPhoneNumber(localNumber, matchingCountry.code);
      setDisplayValue(formatted);
      
      // Update selected country if needed
      if (selectedCountry.dial_code !== matchingCountry.dial_code) {
        setSelectedCountry(matchingCountry);
      }
    } else {
      // Value doesn't have country code, assume it's local
      const formatted = formatPhoneNumber(value, selectedCountry.code);
      setDisplayValue(formatted);
    }
  }, [value, selectedCountry.code]);

  const formatPhoneNumber = (number, countryCode) => {
    const digits = number.replace(/\D/g, '');
    
    // Remove leading 0 for African countries
    let cleanDigits = digits;
    if (['NG', 'KE', 'GH', 'UG', 'ZA'].includes(countryCode) && digits.startsWith('0')) {
      cleanDigits = digits.substring(1);
    }
    
    // Format based on country
    switch (countryCode) {
      case 'NG': // Nigeria: 801 234 5678
        if (cleanDigits.length <= 3) return cleanDigits;
        if (cleanDigits.length <= 6) return `${cleanDigits.slice(0, 3)} ${cleanDigits.slice(3)}`;
        return `${cleanDigits.slice(0, 3)} ${cleanDigits.slice(3, 6)} ${cleanDigits.slice(6, 10)}`;
      
      case 'UG': // Uganda: 712 345678
        if (cleanDigits.length <= 3) return cleanDigits;
        return `${cleanDigits.slice(0, 3)} ${cleanDigits.slice(3, 9)}`;
      
      case 'KE': // Kenya: 712 345 678
        if (cleanDigits.length <= 3) return cleanDigits;
        if (cleanDigits.length <= 6) return `${cleanDigits.slice(0, 3)} ${cleanDigits.slice(3)}`;
        return `${cleanDigits.slice(0, 3)} ${cleanDigits.slice(3, 6)} ${cleanDigits.slice(6, 9)}`;
      
      default:
        // Default: group in 3s
        return cleanDigits.replace(/(\d{3})(?=\d)/g, '$1 ');
    }
  };

  const handleSelectCountry = (country) => {
    setSelectedCountry(country);
    setShowDropdown(false);
    
    // Re-format current number with new country code
    if (displayValue && onChange) {
      const digitsOnly = displayValue.replace(/\D/g, '');
      const cleanNumber = digitsOnly.startsWith('0') ? digitsOnly.substring(1) : digitsOnly;
      const fullNumber = country.dial_code + cleanNumber;
      onChange(fullNumber);
    }
  };

  const handlePhoneChange = (e) => {
    const newValue = e.target.value;
    setDisplayValue(newValue);
    
    // Extract digits and remove leading 0 if present
    const digitsOnly = newValue.replace(/\D/g, '');
    const cleanNumber = digitsOnly.startsWith('0') ? digitsOnly.substring(1) : digitsOnly;
    
    // Send full formatted number to parent
    if (onChange) {
      const fullNumber = selectedCountry.dial_code + cleanNumber;
      onChange(fullNumber);
    }
  };

  const handleInputBlur = (e) => {
    // Re-format on blur
    const digitsOnly = displayValue.replace(/\D/g, '');
    const formatted = formatPhoneNumber(digitsOnly, selectedCountry.code);
    setDisplayValue(formatted);
    
    if (onBlur) {
      onBlur(e);
    }
  };

  const handleInputFocus = () => {
    // Show raw digits when focused for editing
    const digitsOnly = displayValue.replace(/\D/g, '');
    setDisplayValue(digitsOnly);
  };

  return (
    <div className="relative w-full text-[.8rem] text-gray-500">
      <div className={`flex items-center w-full border ${error ? 'border-red-500' : 'border-gray-200'} rounded bg-[#F7F7F7]`}>
        {/* Country Selector - ORIGINAL DESIGN */}
        <div ref={dropdownRef} className="relative">
          <div
            onClick={() => !disabled && setShowDropdown(prev => !prev)}
            className={`flex items-center h-10 px-3 ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'} border-r border-gray-200`}
          >
            <img
              src={selectedCountry.flag}
              alt={selectedCountry.code}
              className="w-5 h-4 mr-2"
            />
            <span className="text-gray-700">{selectedCountry.dial_code}</span>
          </div>
          
          {/* Dropdown */}
          {showDropdown && !disabled && (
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
                  <span className="flex-1">{country.name}</span>
                  <span className="ml-auto text-gray-600">{country.dial_code}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        
        {/* Phone Input - Shows formatted number */}
        <input
          type="tel"
          value={displayValue}
          onChange={handlePhoneChange}
          onBlur={handleInputBlur}
          onFocus={handleInputFocus}
          className={`flex-grow text-[.8rem] text-gray-500 h-10 px-3 outline-none bg-transparent ${disabled ? 'bg-gray-100 cursor-not-allowed' : ''}`}
          placeholder="801 234 5678"
          disabled={disabled}
        />
      </div>
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
};

export default PhoneInput;