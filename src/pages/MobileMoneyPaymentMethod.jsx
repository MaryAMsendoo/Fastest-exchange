import React, { useRef, useState, useEffect } from 'react';
import Label from '../Components/atoms/Label';
import { Copy } from 'lucide-react';
import Button from '../Components/atoms/Button';
import ArrowUp from '../Components/atoms/ArrowUp';
import disabledArrow from "../assets/disabledarrow.png";
import Receipt from '../Components/molecules/Receipt';
import TransactionPinModal from '../Components/molecules/TransactionPinModal';
import TransactionStatusModal from '../Components/molecules/TransactionStatusModal';
import { useNavigate } from 'react-router-dom';
import { useSwap } from '../context/SwapContext';
import { useKyc } from '../context/KycContext';
import { toast } from 'react-toastify';
import { getPaymentMethods } from '../services/endPoints';
import countries from '../Components/Countries';

export default function MobileMoneyPaymentMethod() {
  const {
    conversion,
    updateConversion,
    createSwap,
    loading,
    validateSwapForSubmission
  } = useSwap();
  
  const { checkAndProceed } = useKyc();

  const [copiedField, setCopiedField] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [message, setMessage] = useState('PNG, JPG, JPEG, PDF | Max 512KB');
  const [showModal, setShowModal] = useState(false);
  const [showTransactionStatus, setShowTransactionStatus] = useState(false);
  const [isValidating, setIsValidating] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [mobileMethods, setMobileMethods] = useState([]);
  const [filteredMobileMethods, setFilteredMobileMethods] = useState([]);
  const [selectedMobileMethod, setSelectedMobileMethod] = useState(null);
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  // fetch mobile money payment methods and filter by current currency
  useEffect(() => {
    let active = true;

    // Map currency to country code
    const currencyToCountryMap = {
      'UGX': 'UG', // Uganda
      'XAF': 'CM', // Cameroon
      'NGN': 'NG'  // Nigeria
    };

    const fetchMethods = async () => {
      try {
        const res = await getPaymentMethods();
        const methods = res?.data || [];
        if (!active) return;

        // Get current country code based on currency
        const currentCountryCode = currencyToCountryMap[conversion.currencyFrom];
        console.log('🔄 Filtering mobile methods:', {
          currencyFrom: conversion.currencyFrom,
          countryCode: currentCountryCode,
          allMethods: methods.length
        });

        // Filter for mobile money methods for the current country
        const mobiles = methods.filter(m => 
          (m?.type || '').toLowerCase() === 'mobile money' && 
          m?.is_active &&
          m?.country_code === currentCountryCode
        );

        console.log('📱 Filtered Mobile Methods:', mobiles);

        if (mobiles?.length > 0) {
          setMobileMethods(mobiles);
          setFilteredMobileMethods(mobiles);
          const idx = Math.floor(Math.random() * mobiles.length);
          const selectedMobile = mobiles[idx];
          setSelectedMobileMethod(selectedMobile);
          
          // Store the selected mobile money details in context
          updateConversion({
            paymentMethodDetails: {
              type: 'mobile-money',
              provider: selectedMobile?.provider || selectedMobile?.label,
              mobileNumber: selectedMobile?.mobile_number,
              mobileName: selectedMobile?.mobile_name,
              countryCode: selectedMobile?.country_code,
              countryName: selectedMobile?.country_name,
              id: selectedMobile?.id,
            }
          });
        } else {
          console.log('❌ No mobile money methods found for:', currentCountryCode);
          setMobileMethods([]);
          setFilteredMobileMethods([]);
          setSelectedMobileMethod(null);
        }
      } catch (err) {
        console.error('Failed to load mobile-money methods', err);
      }
    }

    fetchMethods();
    return () => { active = false };
  }, [conversion.currencyFrom, updateConversion]); // Re-fetch when currency changes

  // Check if user has completed previous steps
  useEffect(() => {
    const checkValidation = () => {
      setIsValidating(true);
      setIsValidating(false);
    };

    checkValidation();
  }, [navigate, validateSwapForSubmission, conversion]);

  const handleCopy = (fieldKey, text) => {
    navigator.clipboard.writeText(text)
      .then(() => {
        setCopiedField(fieldKey);
        setTimeout(() => setCopiedField(''), 1000);
      });
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      setIsUploading(true);

      try {
        const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'application/pdf'];
        if (!allowedTypes.includes(file.type)) {
          setMessage('Only PNG, JPG, JPEG, or PDF files are allowed');
          setIsUploading(false);
          return;
        }

        if (file.size > 512 * 1024) {
          setMessage('File size must be less than 513KB');
          setIsUploading(false);
          return;
        }

        setSelectedFile(file);
        setMessage('Uploaded successfully');

        // Save payment proof to context with a small delay to ensure update
        updateConversion({
          paymentProof: file,
          paymentProofName: file.name
        });

        // Wait for context update to complete
        await new Promise(resolve => setTimeout(resolve, 100));

      } catch (err) {
        console.error('Error uploading file:', err);
        setMessage('Error uploading file');
        toast.error('Failed to upload file');
      } finally {
        setIsUploading(false);
      }
    }
  };

  const triggerFileSelect = () => {
    if (!isUploading) {
      fileInputRef.current.click();
    }
  };

  const handleContinue = () => {
    if (selectedFile) {
      // Check KYC requirement for transactions >= 200,000 NGN equivalent
      checkAndProceed(
        conversion.amountSent,
        conversion.currencyFrom,
        { type: 'mobile-money' },
        () => setShowModal(true)
      );
      // If KYC check passed, modal will be shown via callback
      // If KYC is required, the KYC modal will be shown instead
    } else {
      toast.error('Please upload a proof of payment first');
    }
  }

  const handlePinEntered = async (pin) => {
    try {
      // Check if file is still available before proceeding
      if (!conversion.paymentProof && !selectedFile) {
        toast.error('Payment proof is required');
        return;
      }

      await createSwap(pin);
      setShowModal(false);
      setShowTransactionStatus(true);
    } catch (err) {
      console.error('createSwap error', err);
      // Error handled in createSwap
    }
  };

  const handleTransactionStatusClose = () => {
    setShowTransactionStatus(false);
    navigate('/dashboard/transactions');
  }

  // Combined loading state
  const isLoading = loading || isUploading;

  const shuffleMobile = () => {
    if (!filteredMobileMethods?.length) return;
    const idx = Math.floor(Math.random() * filteredMobileMethods.length);
    const selectedMobile = filteredMobileMethods[idx];
    setSelectedMobileMethod(selectedMobile);
    
    // Store the newly selected mobile money details in context
    updateConversion({
      paymentMethodDetails: {
        type: 'mobile-money',
        provider: selectedMobile?.provider || selectedMobile?.label,
        mobileNumber: selectedMobile?.mobile_number,
        mobileName: selectedMobile?.mobile_name,
        countryCode: selectedMobile?.country_code,
        countryName: selectedMobile?.country_name,
        id: selectedMobile?.id,
      }
    });
  };

  // derive country/flag from selected mobile method
  const mobileCountryCode = selectedMobileMethod?.country_code;
  const mobileCountryName = selectedMobileMethod?.country_name || countries.find(c => c.code === mobileCountryCode)?.name;
  const mobileLocalFlag = countries.find(c => c.code === mobileCountryCode)?.flag;
  const mobileFlagSrc = mobileLocalFlag || (mobileCountryCode ? `https://flagcdn.com/${mobileCountryCode.toLowerCase()}.svg` : null);

  // Show loading while validating
  if (isValidating) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Checking your swap details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className='grid grid-cols-12 gap-y-3'>
      <div className='lg:col-span-8 col-span-12 text-[var(--primary-color)] text-[.9rem] font-[600] flex gap-y-6 flex-col'>
        <h5>Account Details</h5>

        {/* Mobile money providers list - Only show filtered methods */}
        {filteredMobileMethods?.length > 0 && (
          <div className='flex items-center gap-2 overflow-x-auto pb-2'>
            {filteredMobileMethods.map((mi) => {
              const activeMi = mi?.id === selectedMobileMethod?.id;
              const flag = countries.find(c => c.code === mi?.country_code)?.flag || `https://flagcdn.com/${(mi?.country_code || '').toLowerCase()}.svg`;

              return (
                <button
                  key={mi.id}
                  type='button'
                  onClick={() => {
                    setSelectedMobileMethod(mi);
                    // Store the selected mobile money details in context
                    updateConversion({
                      paymentMethodDetails: {
                        type: 'mobile-money',
                        provider: mi?.provider || mi?.label,
                        mobileNumber: mi?.mobile_number,
                        mobileName: mi?.mobile_name,
                        countryCode: mi?.country_code,
                        countryName: mi?.country_name,
                        id: mi?.id,
                      }
                    });
                  }}
                  className={`flex items-center gap-2 px-3 py-1 rounded-md border ${activeMi ? 'border-blue-500 bg-blue-50' : 'border-gray-200'} cursor-pointer`}
                >
                  {flag && <img src={flag} alt={mi.countryName || mi.countryCode} className='w-5 h-5 rounded-full' />}
                  <span className='text-[.85rem] font-[600]'>{mi.provider || mi.label}</span>
                </button>
              );
            })}

            <button type='button' onClick={shuffleMobile} className='text-[.85rem] rounded-md border border-gray-200 px-3 py-1 hover:bg-gray-50'>Change provider</button>
          </div>
        )}

        {/* Show message if no methods available for current currency */}
        {filteredMobileMethods?.length === 0 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-yellow-700">
              No mobile money providers available for {conversion.currencyFrom}. 
              Please select a different payment method.
            </p>
          </div>
        )}

        {/* Provider Field with Copy Button */}
        <div className='flex flex-col gap-y-1'>
          <Label text='Provider' />
          <p className='flex w-[300px] justify-between gap-x-24'>
            <span className='flex'>{selectedMobileMethod ? (selectedMobileMethod.provider || selectedMobileMethod.label) : 'No provider selected'}</span>
            <span className='text-gray-400 cursor-pointer flex items-center gap-1'>
              <Copy
                size={16}
                className="cursor-pointer text-gray-500 hover:text-black"
                onClick={() => handleCopy('bank', selectedMobileMethod ? (selectedMobileMethod.provider || selectedMobileMethod.label) : '')}
              />
              {copiedField === 'bank' && (
                <span className='text-gray-700 text-[.6rem] font-[200]'>Copied</span>
              )}
            </span>
          </p>
        </div>

        {/* Mobile Number Field with Copy Button */}
        <div className='flex flex-col gap-y-1'>
          <Label text='Mobile Number' />
          <p className='flex w-[300px] justify-between gap-x-24'>
            <span>{selectedMobileMethod?.mobile_number || 'No number available'}</span>
            <span className='text-gray-400 cursor-pointer flex items-center gap-1'>
              <Copy
                size={16}
                className="cursor-pointer text-gray-500 hover:text-black"
                onClick={() => handleCopy('accountNumber', selectedMobileMethod?.mobile_number || '')}
              />
              {copiedField === 'accountNumber' && (
                <span className='text-gray-700 text-[.6rem] font-[200]'>Copied</span>
              )}
            </span>
          </p>
        </div>

        {/* Mobile Name Display */}
        <div className='flex flex-col gap-y-1'>
          <Label text='Mobile Name' />
          <p className='flex w-[300px] justify-between gap-x-24'>
            <span>{selectedMobileMethod?.mobile_name || 'No name available'}</span>
          </p>
        </div>

        {/* Country & Flag Display */}
        <div className='flex flex-col gap-y-1'>
          <Label text='Country' />
          <p className='flex w-[300px] justify-between gap-x-24 items-center'>
            <span className='flex items-center gap-3'>
              {mobileFlagSrc && (
                <img src={mobileFlagSrc} alt={mobileCountryName ?? mobileCountryCode} className='w-6 h-6 rounded-full object-cover' />
              )}
              <span>{mobileCountryName || mobileCountryCode || 'No country'}</span>
            </span>
          </p>
        </div>

        {/* Upload and Continue Buttons Section */}
        <div className='flex gap-4 md:flex-row flex-col pt-4 mb-9'>
          <div className='md:w-[280px] w-full'>
            <Button
              label={isUploading ? 'Uploading...' : (selectedFile ? 'File Selected' : 'Upload Proof of Payment')}
              style={{ fontSize: "13px" }}
              image={isUploading ? null : <ArrowUp />}
              onClick={triggerFileSelect}
              disabled={isLoading || isUploading}
            />
            <p className={`${selectedFile ? 'text-green-500' : isUploading ? 'text-blue-500' : 'text-gray-700 text-sm font-[00] mt-1'}`}>
              {isUploading ? 'Uploading...' : message}
            </p>
            <input
              type="file"
              ref={fileInputRef}
              style={{ display: 'none' }}
              onChange={handleFileChange}
              accept=".png, .jpg, .jpeg, .pdf"
              disabled={isUploading}
            />
          </div>

          <div className='w-[300px] md:w-[180px]'>
            <Button
              label={isLoading ? 'Processing...' : 'Continue'}
              buttonVariant={selectedFile && !isLoading && !isUploading ? 'primary' : 'disabled'}
              image={selectedFile && !isLoading && !isUploading ? <ArrowUp /> : <img src={disabledArrow} alt="disabled" />}
              onClick={handleContinue}
              disabled={!selectedFile || isLoading || isUploading}
            />
          </div>
        </div>
      </div>

      {/* Receipt Component - Shows transaction summary */}
      <div className='lg:col-span-4 col-span-12 lg:absolute top-25 right-10'>
        <Receipt />
      </div>

      {showModal && (
        <TransactionPinModal
          onContinue={handlePinEntered}
          onCancel={() => setShowModal(false)}
          title='Enter Pin'
          message='Enter your transaction pin to validate the transaction'
          loading={isLoading}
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