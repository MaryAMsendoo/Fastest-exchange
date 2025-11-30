// src/components/BankTransferPaymentMethod.js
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

export default function BankTransferPaymentMethod() {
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
  // we only store the selected bank transfer method
  const [selectedBankPaymentMethod, setSelectedBankPaymentMethod] = useState(null);
  const [bankTransfers, setBankTransfers] = useState([]);
  const [isFetchingBanks, setIsFetchingBanks] = useState(true);
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  // Setting payment method when component mounts
  // useEffect(() => {
  //   setPaymentMethod('bank-transfer');
  // }, [setPaymentMethod]);

  // fetch and select a random bank transfer method for display
  
  useEffect(() => {
    let active = true;

    // Map currency to country code
    const currencyToCountryMap = {
      'UGX': 'UG', // Uganda
      'XAF': 'CM', // Cameroon
      'NGN': 'NG', // Nigeria
      'USD': 'US', // USA
      'KES': 'KE', // Kenya
      'GHS': 'GH', // Ghana
      'ZAR': 'ZA', // South Africa
    };

    const fetchMethods = async () => {
      try {
        setIsFetchingBanks(true);
        const res = await getPaymentMethods();
        const methods = res?.data || [];
        if (!active) return;

        // Get current country code based on currency
        const currentCountryCode = currencyToCountryMap[conversion.currencyFrom];

        // filter for bank transfers matching the current country
        const bankTransfers = methods.filter(m => 
          (m?.type || '').toLowerCase() === 'bank transfer' && 
          m?.is_active &&
          m?.country_code === currentCountryCode
        );

        if (bankTransfers?.length > 0) {
          setBankTransfers(bankTransfers);
          const idx = Math.floor(Math.random() * bankTransfers.length);
          const selectedBank = bankTransfers[idx];
          setSelectedBankPaymentMethod(selectedBank);
          
          // Store the selected bank details in context
          updateConversion({
            paymentMethodDetails: {
              type: 'bank-transfer',
              bank: selectedBank?.bank || selectedBank?.label,
              accountNumber: selectedBank?.account_number,
              accountName: selectedBank?.account_name,
              countryCode: selectedBank?.country_code,
              countryName: selectedBank?.country_name,
              id: selectedBank?.id,
            }
          });
        } else {
          setBankTransfers([]);
          setSelectedBankPaymentMethod(null);
        }
      } catch (err) {
        console.error('Error fetching payment methods', err);
      } finally {
        setIsFetchingBanks(false);
      }
    }

    fetchMethods();
    return () => { active = false };
  }, [conversion.currencyFrom, updateConversion]);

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
        const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg',  'application/pdf'];
        if (!allowedTypes.includes(file.type)) {
setMessage('Only PNG, JPG, JPEG, or PDF files are allowed');
          setIsUploading(false);
          return;
        }

        if (file.size > 512 * 1024) {
          setMessage('File size must be less than 513kb');
          setIsUploading(false);
          return;
        }

        setSelectedFile(file);
        setMessage('Uploaded successfully');

        //  Save payment proof to context 
        updateConversion({
          paymentProof: file,
          paymentProofName: file.name
        });

        //  Wait for context update to complete
        await new Promise(resolve => setTimeout(resolve, 100));

      } catch (error) {
        console.error('Error uploading file:', error);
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
        { type: 'bank-transfer' },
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
      //  Check if file is still available before proceeding
      if (!conversion.paymentProof && !selectedFile) {
        toast.error('Payment proof is required');
        return;
      }

      // Use the createSwap function from SwapContext instead of usePost
      await createSwap(pin);
      setShowModal(false);
      setShowTransactionStatus(true);
    } catch (err) {
      // Error handled in createSwap - but log for developer awareness
      console.error('createSwap error', err);
    }
  };

  const handleTransactionStatusClose = () => {
    setShowTransactionStatus(false);
    navigate('/dashboard/transactions');
  }

  // Combined loading state
  const isLoading = loading || isUploading;

  // derive country/flag from selected method
  const countryCode = selectedBankPaymentMethod?.country_code;
  const countryName = selectedBankPaymentMethod?.country_name || countries.find(c => c.code === countryCode)?.name;
  const localFlag = countries.find(c => c.code === countryCode)?.flag;
  const flagSrc = localFlag || (countryCode ? `https://flagcdn.com/${countryCode.toLowerCase()}.svg` : null);

  const shuffleBank = () => {
    if (!bankTransfers?.length) return;
    const idx = Math.floor(Math.random() * bankTransfers.length);
    const selectedBank = bankTransfers[idx];
    setSelectedBankPaymentMethod(selectedBank);
    
    // Store the newly selected bank details in context
    updateConversion({
      paymentMethodDetails: {
        type: 'bank-transfer',
        bank: selectedBank?.bank || selectedBank?.label,
        accountNumber: selectedBank?.account_number,
        accountName: selectedBank?.account_name,
        countryCode: selectedBank?.country_code,
        countryName: selectedBank?.country_name,
        id: selectedBank?.id,
      }
    });
  };

  // Show loading while validating
  if (isValidating || isFetchingBanks) {
    return (
      <div className="flex items-center justify-center min-h-[240px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading bank transfer details...</p>
        </div>
      </div>
    );
  }

  // Empty state when no bank transfers available
  if (!selectedBankPaymentMethod || bankTransfers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[240px] p-6 bg-white border border-gray-200 rounded-xl text-center">
        <h2 className="text-xl font-bold text-gray-700 mb-2">No Bank Transfer Accounts</h2>
        <p className="text-gray-500 max-w-sm mb-4">There are currently no active bank transfer payment methods available. Please choose another payment method or try again later.</p>
      </div>
    );
  }

  return (
    <div className='grid grid-cols-12 gap-y-3'>
      <div className='lg:col-span-8 col-span-12 text-[var(--primary-color)] text-[.9rem] font-[600] flex flex-col'>
        <h5 className='text-[1.1rem] mb-4'>Account Details</h5>

        {/* List of available bank transfer options */}
        {bankTransfers?.length > 0 && (
          <div className='flex items-center gap-2 overflow-x-auto pb-2'>
            {bankTransfers.map((bt) => {
              const isActive = bt?.id === selectedBankPaymentMethod?.id;

              const flag = countries.find(c => c.code === bt?.country_code)?.flag || `https://flagcdn.com/${(bt?.country_code || '').toLowerCase()}.svg`;

              return (
                <button
                  key={bt.id}
                  onClick={() => {
                    setSelectedBankPaymentMethod(bt);
                    // Store the selected bank details in context
                    updateConversion({
                      paymentMethodDetails: {
                        type: 'bank-transfer',
                        bank: bt?.bank || bt?.label,
                        accountNumber: bt?.account_number,
                        accountName: bt?.account_name,
                        countryCode: bt?.country_code,
                        countryName: bt?.country_name,
                        id: bt?.id,
                      }
                    });
                  }}
                  type='button'
                  className={`flex items-center gap-2 px-3 py-1 rounded-md border ${isActive ? 'border-blue-500 bg-blue-50' : 'border-gray-200'} cursor-pointer`}
                >
                  {flag && <img src={flag} alt={bt.countryName || bt.countryCode} className='w-5 h-5 rounded-full' />}
                  <span className='text-[.85rem] font-[600]'>{bt?.bank || bt?.label}</span>
                </button>
              );
            })}

            <button type='button' onClick={shuffleBank} className='text-[.85rem] rounded-md border border-gray-200 px-3 py-1 hover:bg-gray-50'>Change bank</button>
          </div>
        )}

        {/* Bank Field with Copy Button */}
        <div className='flex flex-col gap-y-1'>
          <Label text='Bank' />
          <p className='flex w-[300px] justify-between gap-x-24'>
            <span className='flex'>{selectedBankPaymentMethod ? (selectedBankPaymentMethod.bank || selectedBankPaymentMethod.label) : 'Equity Bank Uganda (USD)'}</span>
            <span className='text-gray-400 cursor-pointer flex items-center gap-1'>
              <Copy
                size={16}
                className="cursor-pointer text-gray-500 hover:text-black"
                onClick={() => handleCopy('bank', selectedBankPaymentMethod ? (selectedBankPaymentMethod.bank || selectedBankPaymentMethod.label) : 'Equity Bank Uganda (USD)')}
              />
              {copiedField === 'bank' && (
                <span className='text-gray-700 text-[.6rem] font-[200]'>Copied</span>
              )}
            </span>
          </p>
        </div>

        {/* Account Number Field with Copy Button */}
        <div className='flex flex-col gap-y-1 pt-6'>
          <Label text='Account Number' />
          <p className='flex w-full max-w-xs justify-between items-center'>
            <span className='font-mono break-all'>{selectedBankPaymentMethod?.account_number}</span>
            {selectedBankPaymentMethod?.account_number && (
              <span className='text-gray-400 cursor-pointer flex items-center gap-1'>
                <Copy
                  size={16}
                  className="cursor-pointer text-gray-500 hover:text-black"
                  onClick={() => handleCopy('accountNumber', selectedBankPaymentMethod?.account_number)}
                />
                {copiedField === 'accountNumber' && (
                  <span className='text-gray-700 text-[.6rem] font-[200]'>Copied</span>
                )}
              </span>
            )}
          </p>
        </div>

        {/* Account Name Display */}
        <div className='flex flex-col gap-y-1 pt-6'>
          <Label text='Account Name' />
          <p className='flex w-[300px] justify-between gap-x-24'>
            <span>{selectedBankPaymentMethod?.account_name || 'GANDARIA VENTURES LIMITED'}</span>
          </p>
        </div>

        {/* Country & Flag Display */}
        <div className='flex flex-col gap-y-1 pt-6'>
          <Label text='Country' />
          <p className='flex w-[300px] justify-between gap-x-24 items-center'>
            <span className='flex items-center gap-3'>
              {flagSrc && (
                <img src={flagSrc} alt={countryName ?? countryCode} className='w-6 h-6 rounded-full object-cover' />
              )}
              <span>{countryName || countryCode || 'Uganda'}</span>
            </span>
          </p>
        </div>

        {/* Upload and Continue Buttons Section */}
        <div className='flex gap-4 md:flex-row flex-col pt-8 mb-9'>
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

          <div className='md:w-[180px] w-full'>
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