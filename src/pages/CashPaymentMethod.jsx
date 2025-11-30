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

  // fetch cash methods from API 
  useEffect(() => {
    let active = true;

    const loadCashMethods = async () => {
      try {
        const res = await getPaymentMethods();
        const methods = res?.data || [];
        if (!active) return;

        // Filter for cash methods only
        const cash = methods.filter(m => (m?.type || '').toLowerCase() === 'cash' && m?.is_active);
        
        console.log('💰 API Cash Methods:', cash);

        if (cash.length > 0) {
          setCashMethods(cash);
          const selectedCash = cash[0]; // Select first cash method
          setSelectedCashMethod(selectedCash);
          
          // Store the selected cash method details in context
          updateConversion({
            paymentMethodDetails: {
              type: 'cash',
              location: selectedCash?.city_name,
              email: selectedCash?.email,
              phoneNumber: selectedCash?.phone_number,
              countryCode: selectedCash?.country_code,
              countryName: selectedCash?.country_name,
              id: selectedCash?.id,
            }
          });
        } else {
          // No cash methods available from API
          setCashMethods([]);
          setSelectedCashMethod(null);
        }
      } catch (err) {
        console.error('Failed to load cash methods', err);
        // No fallback to any data
        setCashMethods([]);
        setSelectedCashMethod(null);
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
    if (!cashMethods?.length || cashMethods.length === 1) return;
    const currentIndex = cashMethods.findIndex(c => c.id === selectedCashMethod?.id);
    const nextIndex = (currentIndex + 1) % cashMethods.length;
    const selectedCash = cashMethods[nextIndex];
    setSelectedCashMethod(selectedCash);
    
    // Store the newly selected cash method details in context
    updateConversion({
      paymentMethodDetails: {
        type: 'cash',
        location: selectedCash?.city_name, 
        email: selectedCash?.email,
        phoneNumber: selectedCash?.phone_number,
        countryCode: selectedCash?.country_code,
        countryName: selectedCash?.country_name,
        id: selectedCash?.id,
      }
    });
  };

  const handleCopy = (fieldKey, text) => {
    if (!text) return;
    
    navigator.clipboard.writeText(text)
      .then(() => {
        setCopiedField(fieldKey);
        setTimeout(() => setCopiedField(''), 1000);
      });
  };

  // Get display values from API data only
  const countryCode = selectedCashMethod?.country_code;
  const countryName = selectedCashMethod?.country_name;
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

  // Empty state when no cash methods available from API
  if (!selectedCashMethod || cashMethods.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[240px] p-6 bg-white border border-gray-200 rounded-xl text-center">
        <h2 className="text-xl font-bold text-gray-700 mb-2">No Cash Payment Methods Available</h2>
        <p className="text-gray-500 max-w-sm mb-4">There are currently no active cash payment methods available. Please choose another payment method.</p>
      </div>
    );
  }

  return (
    <div className='grid grid-cols-12 gap-y-3'>
      <div className='lg:col-span-8 col-span-12 text-[var(--primary-color)] text-[.9rem] mt- mb-9 font-[600] flex gap-y-6 flex-col'>
        <h5>How to make payment using cash</h5>

        {/* Available cash pickup locations */}
        {cashMethods.length > 0 && (
          <div className='flex items-center gap-2 overflow-x-auto pb-3'>
            {cashMethods.map((cashMethod) => {
              const isActive = selectedCashMethod?.id === cashMethod.id;
              const flag = countries.find(ct => ct.code === cashMethod?.country_code)?.flag || 
                          `https://flagcdn.com/${(cashMethod?.country_code || '').toLowerCase()}.svg`;

              return (
                <button
                  key={cashMethod.id}
                  type='button'
                  onClick={() => {
                    setSelectedCashMethod(cashMethod);
                    // Store the selected cash method details in context - UPDATED: city_name instead of country_name
                    updateConversion({
                      paymentMethodDetails: {
                        type: 'cash',
                        location: cashMethod?.city_name, // Use city_name as location
                        email: cashMethod?.email,
                        phoneNumber: cashMethod?.phone_number,
                        countryCode: cashMethod?.country_code,
                        countryName: cashMethod?.country_name,
                        id: cashMethod?.id,
                      }
                    });
                  }}
                  className={`flex items-center gap-2 px-3 py-1 rounded-md border ${isActive ? 'border-blue-500 bg-blue-50' : 'border-gray-200'} cursor-pointer`}
                >
                  {flag && <img src={flag} alt={cashMethod.city_name || cashMethod.country_name || cashMethod.country_code} className='w-5 h-5 rounded-full' />}
                  {/* UPDATED: Display city_name first, fallback to country_name, then country_code */}
                  <span className='text-[.85rem] font-[600]'>{cashMethod.city_name || cashMethod.country_name || cashMethod.country_code}</span>
                </button>
              );
            })}

            {/* Show change location button only if there are multiple locations */}
            {cashMethods.length > 1 && (
              <button type='button' onClick={shuffleCash} className='text-[.85rem] rounded-md border border-gray-200 px-3 py-1 hover:bg-gray-50'>
                Change location
              </button>
            )}
          </div>
        )}

        <div>
          <Label text='Country' />
          <p className='flex w-[300px] justify-between gap-x-24 items-center mb-2'>
            <span className='flex items-center gap-3'>
              {flagSrc && <img src={flagSrc} alt={countryName ?? countryCode} className='w-6 h-6 rounded-full object-cover' />}
              <span>{countryName || countryCode || ''}</span>
            </span>
          </p>
          
          <Label text="Step 1" />
          <p>
            <span className="text-[var(--secondary-color)]">Contact our agent to arrange cash pickup via: </span>
            <span className='text-[var(--primary-color)] cursor-pointer flex items-center gap-2'>
              <span onClick={() => handleCopy('cash-email', selectedCashMethod?.email)}>
                {selectedCashMethod?.email || 'No email available'}
              </span>
              {selectedCashMethod?.email && (
                <>
                  <Copy size={16} className='cursor-pointer text-gray-500 hover:text-black' onClick={() => handleCopy('cash-email', selectedCashMethod?.email)} />
                  {copiedField === 'cash-email' && (<span className='text-gray-700 text-[.6rem] font-[200]'>Copied</span>)}
                </>
              )}
            </span>
            <span className="text-[var(--secondary-color)]">
              <br />
              or Call:
            </span>
            <span className='text-[var(--primary-color)] cursor-pointer flex items-center gap-2'>
              <span onClick={() => handleCopy('cash-phone', selectedCashMethod?.phone_number)}>
                {selectedCashMethod?.phone_number || 'No phone number available'}
              </span>
              {selectedCashMethod?.phone_number && (
                <>
                  <Copy size={16} className='cursor-pointer text-gray-500 hover:text-black' onClick={() => handleCopy('cash-phone', selectedCashMethod?.phone_number)} />
                  {copiedField === 'cash-phone' && (<span className='text-gray-700 text-[.6rem] font-[200]'>Copied</span>)}
                </>
              )}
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