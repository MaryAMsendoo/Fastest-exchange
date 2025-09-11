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
import { useSwap } from '../Components/context/SwapContext';
import { toast } from 'react-toastify';

export default function BankTransferPaymentMethod() {
  const {
    conversion,
    beneficiaryDetails,
    setPaymentProof,
    createSwap,
    loading
  } = useSwap();

  const [copiedField, setCopiedField] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [message, setMessage] = useState('PDF/JPG | Max 5MB');
  const [showModal, setShowModal] = useState(false);
  const [showTransactionStatus, setShowTransactionStatus] = useState(false);
  const [isValidating, setIsValidating] = useState(true); // Add loading state for validation
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  // Validation function - add this inside the component
  const validateSwapData = () => {
    return (
      conversion?.amountSent > 0 &&
      conversion?.currencyFrom &&
      conversion?.currencyTo &&
      beneficiaryDetails?.bank &&
      beneficiaryDetails?.accountNumber &&
      beneficiaryDetails?.accountName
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
  }, [navigate]);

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
      setPaymentProof(file);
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
      await createSwap(pin);
      setShowModal(false);
      setShowTransactionStatus(true);
    } catch (error) {
      // Error is already handled in createSwap
    }
  };

  const handleTransactionStatusClose = () => {
    setShowTransactionStatus(false);
    navigate('/dashboard/transactions');
  }

  return (
    <div className='grid grid-cols-12 gap-y-3'>
      <div className='lg:col-span-8 col-span-12 text-[var(--primary-color)] text-[.9rem] mt-6 mb-9 font-[600] flex gap-y-6 flex-col'>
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
          <div className='w-[300px]'>
            <Button
              label={selectedFile ? 'File Selected' : 'Upload Proof of Payment'}
              style={{ fontSize: "13px" }}
              image={<ArrowUp />}
              onClick={triggerFileSelect}
              disabled={loading}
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
              label={loading ? 'Processing...' : 'Continue'}
              buttonVariant={selectedFile && !loading ? 'primary' : 'disabled'}
              image={selectedFile && !loading ? <ArrowUp /> : <img src={disabledArrow} alt="disabled" />}
              onClick={handleContinue}
              disabled={!selectedFile || loading}
            />
          </div>
        </div>
      </div>

      <div className='lg:col-span-4 col-span-12'>
        <Receipt
          value1={beneficiaryDetails?.accountName}
          value2={beneficiaryDetails?.accountNumber}
          value3={beneficiaryDetails?.bank}
          value4={beneficiaryDetails?.narration}
          label1={`Receiver ${conversion?.currencyTo || ''} Account Name`}
          label2={`Receiver ${conversion?.currencyTo || ''} Account Number`}
          label3={`Receiver ${conversion?.currencyTo || ''} Bank`}
        />
      </div>

      {showModal && (
        <TransactionPinModal
          onContinue={handlePinEntered}
          onCancel={() => setShowModal(false)}
          title='Enter Pin'
          message='Enter your transaction pin to validate the transaction'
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