import { useState, useEffect } from 'react';

// Map country codes to phone prefixes
const COUNTRY_CODE_MAPPING = {
  'US': '+1',    'GB': '+44',   'UG': '+256',  'NG': '+234',
  'KE': '+254',  'GH': '+233',  'ZA': '+27',   'IN': '+91',
  'CA': '+1',    'AU': '+61',   'DE': '+49',   'FR': '+33',
  'BR': '+55',   'CN': '+86',   'JP': '+81',   'RU': '+7',
  'MX': '+52',   'RW': '+250',  'TZ': '+255',  'ET': '+251',
  'CM': '+237',  'CI': '+225',  'SN': '+221',  'MA': '+212',
  'EG': '+20',
};

const useIPGeolocation = (defaultCountry = 'NG') => {
  const [detectedCountry, setDetectedCountry] = useState({
    code: defaultCountry,
    dialCode: COUNTRY_CODE_MAPPING[defaultCountry] || '+234',
    loading: true,
    error: null
  });

  useEffect(() => {
    const detectCountryByIP = async () => {
      try {
        // Using ip-api.com (free tier)
        const response = await fetch('https://ip-api.com/json/?fields=status,countryCode,country');
        const data = await response.json();
        
        if (data.status === 'success') {
          const countryCode = data.countryCode;
          const dialCode = COUNTRY_CODE_MAPPING[countryCode] || COUNTRY_CODE_MAPPING[defaultCountry];
          
          setDetectedCountry({
            code: countryCode,
            dialCode: dialCode,
            countryName: data.country,
            loading: false,
            error: null
          });
          
          console.log(`Detected country: ${data.country} (${countryCode}) - Dial code: ${dialCode}`);
        } else {
          throw new Error(data.message || 'Failed to detect country');
        }
      } catch (error) {
        console.warn('IP geolocation failed, using default:', error.message);
        setDetectedCountry({
          code: defaultCountry,
          dialCode: COUNTRY_CODE_MAPPING[defaultCountry] || '+234',
          loading: false,
          error: error.message
        });
      }
    };

    detectCountryByIP();
  }, [defaultCountry]);

  return detectedCountry;
};

export default useIPGeolocation;