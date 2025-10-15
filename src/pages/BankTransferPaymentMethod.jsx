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
    createSwap, 
    loading,
    validateSwapForSubmission 
  } = useSwap();

  const [copiedField, setCopiedField] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [message, setMessage] = useState('PDF/JPG | Max 5MB');
  const [showModal, setShowModal] = useState(false);
  const [showTransactionStatus, setShowTransactionStatus] = useState(false);
  const [isValidating, setIsValidating] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  // Set payment method when component mounts
  useEffect(() => {
    setPaymentMethod('bank-transfer');
  }, [setPaymentMethod]);

  // Check if user has completed previous steps
  useEffect(() => {
    const checkValidation = () => {
      setIsValidating(true);
      
      console.log('🔍 Bank Transfer Payment Validation Debug:', {
        deliveryMethod: conversion.deliveryMethod,
        deliveryDetails: conversion.deliveryDetails,
        amountSent: conversion.amountSent,
        rate: conversion.rate
      });
      
      // const validation = validateSwapForSubmission();
      // console.log('🔍 Validation result:', validation);
      
      // if (!validation.isValid) {
      //   console.log(' Validation errors:', validation.errors);
      //   console.log(' Context data lost, redirecting to swap page...');
        
      //   toast.error("Session expired. Please start over from the swap page.");
        
      //   //  Redirect to main swap page
      //   navigate('/dashboard/swap', { 
      //     replace: true
      //   });
      //   return;
      // }
      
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
        const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
        if (!allowedTypes.includes(file.type)) {
          setMessage('Only PDF and JPG/PNG files are allowed');
          setIsUploading(false);
          return;
        }

        if (file.size > 5 * 1024 * 1024) {
          setMessage('File size must be less than 5MB');
          setIsUploading(false);
          return;
        }

        setSelectedFile(file);
        setMessage('Uploaded successfully');
        
        console.log(' File selected:', file.name, file.size, file.type);
        
        //  Save payment proof to context with a small delay to ensure update
        updateConversion({
          paymentProof: file,
          paymentProofName: file.name
        });

        //  Wait for context update to complete
        await new Promise(resolve => setTimeout(resolve, 100));
        
        console.log(' File saved to context');
        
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
      console.log(' Continuing with file:', selectedFile.name);
      setShowModal(true);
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
    } catch (error) {
      // Error handled in createSwap
    }
  };

  const handleTransactionStatusClose = () => {
    setShowTransactionStatus(false);
    navigate('/dashboard/transactions');
  }

  // Combined loading state
  const isLoading = loading || isUploading;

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
      <div className='lg:col-span-8 col-span-12 text-[var(--primary-color)] text-[.9rem] mt-2 font-[600] flex gap-y-1 flex-col'>
        <h5 className='text-[1.1rem] mb-4'>Account Details</h5>

        {/* Bank Field with Copy Button */}
        <div className='flex flex-col mb-2 gap-y-1'>
          <Label text='Bank' />
          <p className='flex w-[400px] justify-between gap-x-24'>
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
        <div className='flex flex-col mb-2 gap-y-1'>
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
        <div className='flex gap-4 md:flex-row flex-col pt-8'>
          <div className='md:w-[300px] w-full'>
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
              accept=".pdf,.jpg,.jpeg,.png"
              disabled={isUploading}
            />
          </div>

          <div className='md:w-[200px] w-full'>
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