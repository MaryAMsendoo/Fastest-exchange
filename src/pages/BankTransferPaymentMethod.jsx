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
import { toast } from 'react-toastify';
import usePost from '../hooks/usePost';

export default function BankTransferPaymentMethod() {
  const {
    conversion,
    updateConversion,
    setPaymentMethod,
    loading
  } = useSwap();

  const [copiedField, setCopiedField] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [message, setMessage] = useState('PDF/JPG | Max 5MB');
  const [showModal, setShowModal] = useState(false);
  const [showTransactionStatus, setShowTransactionStatus] = useState(false);
  const [isValidating, setIsValidating] = useState(true);
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  // Use the usePost hook for PIN verification (NEW ENDPOINT NEEDED)
  const { mutate: verifyPin, loading: pinVerificationLoading } = usePost('/auth/verify-pin');
  
  // Use the existing swap endpoint
  const { mutate: createSwap, loading: swapCreationLoading } = usePost('/swap');

  // Validation function
  const validateSwapData = () => {
    return (
      conversion?.amountSent > 0 &&
      conversion?.currencyFrom &&
      conversion?.currencyTo &&
      conversion?.deliveryDetails?.bank &&
      conversion?.deliveryDetails?.accountNumber &&
      conversion?.deliveryDetails?.accountName
    );
  };

  // Check if user has completed previous steps
  useEffect(() => {
    const checkValidation = () => {
      setIsValidating(true);
      
      if (!validateSwapData()) {
        toast.error("Please complete the swap details first");
        navigate('/dashboard/swap', { 
          replace: true
        });
        return;
      }
      
      setIsValidating(false);
    };

    checkValidation();
  }, [navigate, conversion]);

  // Set payment method when component mounts
  useEffect(() => {
    setPaymentMethod('bank-transfer');
  }, [setPaymentMethod]);

  const handleCopy = (fieldKey, text) => {
    navigator.clipboard.writeText(text)
      .then(() => {
        setCopiedField(fieldKey);
        setTimeout(() => setCopiedField(''), 1000);
      });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
        setMessage('Only PDF and JPG/PNG files are allowed');
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setMessage('File size must be less than 5MB');
        return;
      }

      setSelectedFile(file);
      setMessage('Uploaded successfully');
      
      // Save payment proof to context
      updateConversion({
        paymentProof: file,
        paymentProofName: file.name
      });
    }
  };

  const triggerFileSelect = () => fileInputRef.current.click();

  const handleContinue = () => {
    if (selectedFile) {
      setShowModal(true);
    }
  }

  const handlePinEntered = async (pin) => {
    try {
      // Step 1: Verify the PIN first (using the new endpoint)
      await verifyPin({
        pin: pin,
        transactionType: 'swap',
        amount: conversion.amountSent,
        currencyFrom: conversion.currencyFrom,
        currencyTo: conversion.currencyTo
      });

      // Step 2: If PIN verification succeeds, create the swap using existing endpoint
      const swapData = {
        amountSent: conversion.amountSent,
        currencyFrom: conversion.currencyFrom,
        currencyTo: conversion.currencyTo,
        rate: conversion.rate,
        amountToReceive: conversion.amountToReceive,
        deliveryDetails: conversion.deliveryDetails,
        paymentMethod: 'bank-transfer',
        paymentProof: conversion.paymentProof, // File handling might need FormData
        transactionPin: pin // Include the verified PIN
      };

      // Use the existing swap endpoint
      const swapResult = await createSwap(swapData);
      
      console.log('Swap created successfully:', swapResult);
      
      // Show success status
      setShowModal(false);
      setShowTransactionStatus(true);
      
      toast.success('Swap transaction completed successfully!');
      
    } catch (error) {
      console.error('Transaction failed:', error);
      
      // Handle specific error cases
      if (error.response?.status === 401) {
        toast.error('Invalid PIN. Please try again.');
      } else if (error.response?.status === 400) {
        const errorMessage = error.response?.data?.message || 'Invalid request';
        toast.error(errorMessage);
      } else if (error.response?.status === 429) {
        toast.error('Too many failed attempts. Please try again later.');
      } else {
        toast.error('Transaction failed. Please try again.');
      }
      
      throw error;
    }
  };

  const handleTransactionStatusClose = () => {
    setShowTransactionStatus(false);
    navigate('/dashboard/transactions');
  }

  // Combined loading state
  const isLoading = pinVerificationLoading || swapCreationLoading;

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
      {/* ... (rest of your JSX remains the same) ... */}
      <div className='lg:col-span-8 col-span-12 text-[var(--primary-color)] text-[.9rem] mt-10 mb-9 font-[600] flex gap-y-6 flex-col'>
        <h5>Account Details</h5>

        {/* Bank Field with Copy Button */}
        <div className='flex flex-col gap-y-1'>
          <Label text='Bank' />
          <p className='flex w-[300px] justify-between gap-x-24'>
            <span className='flex'>Equity Bank Uganda (USD)</span>
            <span className='text-gray-400 cursor-pointer flex items-center gap-1'>
              <Copy
                size={16}
                className="cursor-pointer text-gray-500 hover:text-black"
                onClick={() => handleCopy('bank', 'Equity Bank Uganda (USD)')}
              />
              {copiedField === 'bank' && (
                <span className='text-gray-700 text-[.6rem] font-[200]'>Copied</span>
              )}
            </span>
          </p>
        </div>

        {/* Account Number Field with Copy Button */}
        <div className='flex flex-col gap-y-1'>
          <Label text='Account Number' />
          <p className='flex w-[300px] justify-between gap-x-24'>
            <span>1037201522025</span>
            <span className='text-gray-400 cursor-pointer flex items-center gap-1'>
              <Copy
                size={16}
                className="cursor-pointer text-gray-500 hover:text-black"
                onClick={() => handleCopy('accountNumber', '1037201522025')}
              />
              {copiedField === 'accountNumber' && (
                <span className='text-gray-700 text-[.6rem] font-[200]'>Copied</span>
              )}
            </span>
          </p>
        </div>

        {/* Account Name Display */}
        <div className='flex flex-col gap-y-1'>
          <Label text='Account Name' />
          <p className='flex w-[300px] justify-between gap-x-24'>
            <span>GANDARIA VENTURES LIMITED</span>
          </p>
        </div>

        {/* Upload and Continue Buttons Section */}
        <div className='flex gap-4 md:flex-row flex-col'>
          <div className='w-[400px]'>
            <Button
              label={selectedFile ? 'File Selected' : 'Upload Proof of Payment'}
              style={{ fontSize: "13px" }}
              image={<ArrowUp />}
              onClick={triggerFileSelect}
              disabled={isLoading}
            />
            <p className={`${selectedFile ? 'text-green-500' : 'text-gray-700 text-sm font-[00] mt-1'}`}>
              {message}
            </p>
            <input
              type="file"
              ref={fileInputRef}
              style={{ display: 'none' }}
              onChange={handleFileChange}
              accept=".pdf,.jpg,.jpeg,.png"
            />
          </div>

          <div className='w-[300px] md:w-[200px]'>
            <Button
              label={isLoading ? 'Processing...' : 'Continue'}
              buttonVariant={selectedFile && !isLoading ? 'primary' : 'disabled'}
              image={selectedFile && !isLoading ? <ArrowUp /> : <img src={disabledArrow} alt="disabled" />}
              onClick={handleContinue}
              disabled={!selectedFile || isLoading}
            />
          </div>
        </div>
      </div>

      {/* Receipt Component - Shows transaction summary */}
      <div className='lg:col-span-4 col-span-12'>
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