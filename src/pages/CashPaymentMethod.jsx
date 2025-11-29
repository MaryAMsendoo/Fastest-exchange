// src/components/CashPaymentMethod.js
import React, { useState, useEffect } from "react";
import Receipt from "../Components/molecules/Receipt";
import { Copy } from 'lucide-react';
import { getPaymentMethods } from '../services/endPoints';
import countries from '../Components/Countries';
import Label from "../Components/atoms/Label";
import { useNavigate } from "react-router-dom";
import Button from "../Components/atoms/Button";
import ArrowUp from "../Components/atoms/ArrowUp";
import TransactionPinModal from "../Components/molecules/TransactionPinModal";
import TransactionStatusModal from "../Components/molecules/TransactionStatusModal";
import { useSwap } from "../context/SwapContext";

export default function CashPaymentMethod() {
  const [showModal, setShowModal] = useState(false);
  const [showTransactionStatus, setShowTransactionStatus] = useState(false);
  const [cashMethods, setCashMethods] = useState([]);
  const [selectedCashMethod, setSelectedCashMethod] = useState(null);
  const [copiedField, setCopiedField] = useState('');
  const [isValidating, setIsValidating] = useState(true);
  const navigate = useNavigate();

  const {
    createSwap,
    loading,
    validateSwapForSubmission,
    conversion,
    updateConversion
  } = useSwap();

  // Mock locations data 
  const mockLocations = [
    {
      id: 'kampala-location',
      name: 'Kampala',
      country_code: 'UG',
      country_name: 'Uganda',
      email: 'hello@fastest.exchange',
      phone_number: '+256780433930',
      type: 'cash',
      is_active: true,
      location: 'Kampala'
    },
    {
      id: 'makurdi-location',
      name: 'Makurdi',
      country_code: 'NG',
      country_name: 'Nigeria',
      email: 'hello@fastest.exchange',
      phone_number: '+234708833940',
      type: 'cash',
      is_active: true,
      location: 'Makurdi'
    }
  ];

  // fetch cash methods from API and COMBINE with mock locations
  useEffect(() => {
    let active = true;

    const loadCashMethods = async () => {
      try {
        const res = await getPaymentMethods();
        const methods = res?.data || [];
        if (!active) return;

        // Filter for cash methods
        const cash = methods.filter(m => (m?.type || '').toLowerCase() === 'cash' && m?.is_active);

        // console.log(' API Cash Methods:', cash);

        // ALWAYS USE MOCK LOCATIONS REGARDLESS OF WHAT API RETURNs FOR NOW
        let finalCashMethods = [...mockLocations];

        if (cash.length > 0) {
          // For each mock location, try to find matching API data
          finalCashMethods = mockLocations.map(mockLocation => {
            const apiMethod = cash.find(api => api.country_code === mockLocation.country_code);
            if (apiMethod) {
              // Combine API data with mock location
              return {
                ...apiMethod,
                location: mockLocation.name,
                email: apiMethod.email || mockLocation.email,
                phone_number: apiMethod.phone_number || mockLocation.phone_number,
              };
            }
            // If no API data for this location, use mock data
            return mockLocation;
          });
        }

        // console.log('Final Cash Methods:', finalCashMethods);

        if (finalCashMethods?.length > 0) {
          setCashMethods(finalCashMethods);
          const selectedCash = finalCashMethods[0]; // Always select first one
          setSelectedCashMethod(selectedCash);

          // Store the selected cash method details in context
          updateConversion({
            paymentMethodDetails: {
              type: 'cash',
              location: selectedCash?.location,
              email: selectedCash?.email,
              phoneNumber: selectedCash?.phone_number,
              countryCode: selectedCash?.country_code,
              countryName: selectedCash?.country_name,
              id: selectedCash?.id,
            }
          });
        }
      } catch (err) {
        // console.error('Failed to load cash methods', err);
        // Fallback to mock data on error
        setCashMethods(mockLocations);
        setSelectedCashMethod(mockLocations[0]);
      }
    };

    loadCashMethods();
    return () => { active = false };
  }, [updateConversion]);

  // Check if user has completed previous steps
  useEffect(() => {
    const checkValidation = () => {
      setIsValidating(true);
      setIsValidating(false);
    };

    checkValidation();
  }, [navigate, validateSwapForSubmission, conversion]);

  const handlePinEntered = async (pin) => {
    try {
      await createSwap(pin);
      setShowModal(false);
      setShowTransactionStatus(true);
    } catch (err) {
      console.error('createSwap err', err);
    }
  };

  const handleTransactionStatusClose = () => {
    setShowTransactionStatus(false);
    navigate("/dashboard/transactions");
  };

  const shuffleCash = () => {
    if (!cashMethods?.length) return;
    const currentIndex = cashMethods.findIndex(c => c.id === selectedCashMethod?.id);
    const nextIndex = (currentIndex + 1) % cashMethods.length;
    const selectedCash = cashMethods[nextIndex];
    setSelectedCashMethod(selectedCash);

    // Store the newly selected cash method details in context
    updateConversion({
      paymentMethodDetails: {
        type: 'cash',
        location: selectedCash?.location,
        email: selectedCash?.email,
        phoneNumber: selectedCash?.phone_number,
        countryCode: selectedCash?.country_code,
        countryName: selectedCash?.country_name,
        id: selectedCash?.id,
      }
    });
  };

  const handleCopy = (fieldKey, text) => {
    navigator.clipboard.writeText(text)
      .then(() => {
        setCopiedField(fieldKey);
        setTimeout(() => setCopiedField(''), 1000);
      });
  };

  // Get display values
  const countryCode = selectedCashMethod?.country_code;
  const countryName = selectedCashMethod?.country_name || countries.find(c => c.code === countryCode)?.name;
  const localFlag = countries.find(c => c.code === countryCode)?.flag;
  const flagSrc = localFlag || (countryCode ? `https://flagcdn.com/${countryCode.toLowerCase()}.svg` : null);

  // Show loading while validating
  if (isValidating) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="text-gray-600">Checking your details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className='grid grid-cols-12 gap-y-3'>
      <div className='lg:col-span-8 col-span-12 text-[var(--primary-color)] text-[.9rem] mt- mb-9 font-[600] flex gap-y-6 flex-col'>
        <h5>How to make payment using cash</h5>

        {/* Available cash pickup locations */}
        {cashMethods?.length > 0 && (
          <div className='flex items-center gap-2 overflow-x-auto pb-3'>
            {cashMethods.map((c) => {
              const isActive = selectedCashMethod?.id === c.id;
              const flag = countries.find(ct => ct.code === c?.country_code)?.flag || `https://flagcdn.com/${(c?.country_code || '').toLowerCase()}.svg`;

              return (
                <button
                  key={c.id}
                  type='button'
                  onClick={() => {
                    setSelectedCashMethod(c);
                    // Store the selected cash method details in context
                    updateConversion({
                      paymentMethodDetails: {
                        type: 'cash',
                        location: c?.location,
                        email: c?.email,
                        phoneNumber: c?.phone_number,
                        countryCode: c?.country_code,
                        countryName: c?.country_name,
                        id: c?.id,
                      }
                    });
                  }}
                  className={`flex items-center gap-2 px-3 py-1 rounded-md border ${isActive ? 'border-blue-500 bg-blue-50' : 'border-gray-200'} cursor-pointer`}
                >
                  {flag && <img src={flag} alt={c.country_name || c.country_code} className='w-5 h-5 rounded-full' />}
                  <span className='text-[.85rem] font-[600]'>{c.location || c.name}</span>
                </button>
              );
            })}

            <button type='button' onClick={shuffleCash} className='text-[.85rem] rounded-md border border-gray-200 px-3 py-1 hover:bg-gray-50'>Change location</button>
          </div>
        )}

        <div>
          <Label text='Country' />
          <p className='flex w-[300px] justify-between gap-x-24 items-center mb-2'>
            <span className='flex items-center gap-3'>
              {flagSrc && <img src={flagSrc} alt={countryName ?? countryCode} className='w-6 h-6 rounded-full object-cover' />}
              <span>{countryName || countryCode || 'Uganda'}</span>
            </span>
          </p>
          <Label text="Step 1" />
          <p>
            <span className="text-[var(--secondary-color)]">Contact our agent to arrange cash pickup via: </span>
            <span className='text-[var(--primary-color)] cursor-pointer flex items-center gap-2'>
              <span onClick={() => handleCopy('cash-email', selectedCashMethod?.email || 'hello@fastest.exchange')}>{selectedCashMethod?.email || 'hello@fastest.exchange'}</span>
              <Copy size={16} className='cursor-pointer text-gray-500 hover:text-black' onClick={() => handleCopy('cash-email', selectedCashMethod?.email || 'hello@fastest.exchange')} />
              {copiedField === 'cash-email' && (<span className='text-gray-700 text-[.6rem] font-[200]'>Copied</span>)}
            </span>
            <span className="text-[var(--secondary-color)]">
              <br />
              or Call:
            </span>
            <span className='text-[var(--primary-color)] cursor-pointer flex items-center gap-2'>
              <span onClick={() => handleCopy('cash-phone', selectedCashMethod?.phone_number || '+256780433930')}>{selectedCashMethod?.phone_number || '+256780433930'}</span>
              <Copy size={16} className='cursor-pointer text-gray-500 hover:text-black' onClick={() => handleCopy('cash-phone', selectedCashMethod?.phone_number || '+256780433930')} />
              {copiedField === 'cash-phone' && (<span className='text-gray-700 text-[.6rem] font-[200]'>Copied</span>)}
            </span>
          </p>
        </div>

        <div>
          <Label text="Step 2" />
          <p>
            Provide the transaction reference number to our agent
          </p>
        </div>

        <div>
          <Label text="Step 3" />
          <p>
            Receiver must present valid ID for verification at pickup
          </p>
        </div>

        {/* Continue Button */}
        <div className="w-[280px]">
          <Button
            label={loading ? 'Processing...' : 'Complete Transaction'}
            buttonVariant="primary"
            image={!loading && <ArrowUp />}
            onClick={() => setShowModal(true)}
            disabled={loading}
          />
        </div>
      </div>

      {/* Receipt Component */}
      <div className='lg:col-span-4 col-span-12 lg:absolute top-25 right-10'>
        <Receipt />
      </div>

      {showModal && (
        <TransactionPinModal
          onContinue={handlePinEntered}
          onCancel={() => setShowModal(false)}
          title="Enter Pin"
          message="Enter your transaction pin to complete the cash pickup transaction"
          loading={loading}
        />
      )}

      {showTransactionStatus && (
        <TransactionStatusModal
          currentStep={1}
          onClose={handleTransactionStatusClose}
        />
      )}
    </div>
  );
}