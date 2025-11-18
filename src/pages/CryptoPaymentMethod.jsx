// src/components/CryptoPaymentMethod.js
import React, { useRef, useState, useEffect } from 'react';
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

export default function CryptoPaymentMethod() {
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
  const [selectedCryptoNetwork, setSelectedCryptoNetwork] = useState('trc20');
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  // Crypto network configurations
  const cryptoNetworks = [
    { id: 'trc20', label: 'USDT - TRC 20', walletAddress: 'TFFa8jMDM8FsThNKYsq7ti5c84BhnRZEMy' },
    { id: 'erc20', label: 'USDT - ERC 20', walletAddress: '0x742d35Cc6634C0532925a3b8Df89A5f5B7f1e8B4' },
    { id: 'bep20', label: 'USDT - BEP 20', walletAddress: '0x742d35Cc6634C0532925a3b8Df89A5f5B7f1e8B4' }
  ];

  // Set payment method when component mounts or network changes
  useEffect(() => {
    setPaymentMethod(selectedCryptoNetwork);
  }, [selectedCryptoNetwork, setPaymentMethod]);

  // Check if user has completed previous steps
  useEffect(() => {
    const checkValidation = () => {
      setIsValidating(true);
      // Add any validation logic here if needed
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
          setMessage('Only PDF, JPG, JPEG, or PNG files are allowed');
          setIsUploading(false);
          return;
        }

        if (file.size > 5 * 1024 * 1024) { // 5MB
          setMessage('File size must be less than 5MB');
          setIsUploading(false);
          return;
        }

        setSelectedFile(file);
        setMessage('Uploaded successfully');

        // Save payment proof to context
        updateConversion({
          paymentProof: file,
          paymentProofName: file.name
        });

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
      setShowModal(true);
    } else {
      toast.error('Please upload a proof of payment first');
    }
  }

  const handlePinEntered = async (pin) => {
    try {
      if (!conversion.paymentProof && !selectedFile) {
        toast.error('Payment proof is required');
        return;
      }

      await createSwap(pin);
      setShowModal(false);
      setShowTransactionStatus(true);
    } catch (err) {
      console.error('createSwap error', err);
    }
  };

  const handleTransactionStatusClose = () => {
    setShowTransactionStatus(false);
    navigate('/dashboard/transactions');
  };

  // Get current wallet address based on selected network
  const currentNetwork = cryptoNetworks.find(network => network.id === selectedCryptoNetwork);
  const walletAddress = currentNetwork?.walletAddress || '';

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
    <div className='grid grid-cols-12 gap-6'>
      {/* Left Column - Payment Method & Instructions */}
      <div className='lg:col-span-8 col-span-12'>
        {/* Payment Method Selection */}
        <div className='mb-8 p-6'>
          <h2 className='text-[var(--primary-color)] md:pt-6 text-2xl font-bold mb-2'>Payment Method</h2>
          <p className='text-gray-600 mb-4'>What is your preferred payment Method?</p>
          
          <div className='grid grid-cols-1 md:grid-cols-3 gap-3'>
            {cryptoNetworks.map((network) => (
              <button
                key={network.id}
                type='button'
                onClick={() => setSelectedCryptoNetwork(network.id)}
                className={`p-4 rounded-lg border-2 text-left transition-all ${
                  selectedCryptoNetwork === network.id
                    ? 'bg-[var(--primary-color)]'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <span className={`font-medium ${
                  selectedCryptoNetwork === network.id 
                    ? 'text-gray-50' 
                    : 'text-gray-700'
                }`}>
                  {network.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* How to Send Instructions */}
        <div className='bg-white rounded-lg p-6 mb-6'>
          <h3 className='text-[var(--primary-color)] text-xl font-bold mb-4'>How to send using crypto</h3>
          
          {/* Step 1 */}
          <div className='mb-6'>
            <h4 className='font-semibold text-gray-800 mb-2'>Step 1</h4>
            <p className='text-gray-600 mb-4'>
              Kindly make the transfer to the wallet address below as shown in the transaction summary
            </p>
            
            {/* Wallet Address */}
            <div className='bg-gray-50 rounded-lg p-4'>
              <label className='block text-sm font-medium text-gray-700 mb-2'>Wallet Address</label>
              <div className='flex items-center justify-between bg-white px-3 py-2 rounded'>
                <span className='font-mono text-sm break-all'>{walletAddress}</span>
                <button
                  type='button'
                  onClick={() => handleCopy('wallet', walletAddress)}
                  className='ml-2 p-1 hover:bg-gray-100 rounded'
                >
                  <Copy size={16} className="text-gray-500" />
                </button>
              </div>
              {copiedField === 'wallet' && (
                <p className='text-green-600 text-xs mt-1'>Copied to clipboard!</p>
              )}
            </div>
          </div>

          {/* Step 2 */}
          <div>
            <h4 className='font-semibold text-gray-800 mb-2'>Step 2</h4>
            <p className='text-gray-600 mb-4'>Attach screenshot of proof and continue</p>
            
            {/* File Upload Section */}
            <div className='flex gap-4 md:flex-row flex-col'>
              <div className='md:w-[280px] w-full'>
                <Button
                  label={isUploading ? 'Uploading...' : (selectedFile ? 'File Selected' : 'Upload Proof of Payment')}
                  style={{ fontSize: "13px" }}
                  image={isUploading ? null : <ArrowUp />}
                  onClick={triggerFileSelect}
                  disabled={isLoading || isUploading}
                />
                <p className={`text-sm mt-1 ${
                  selectedFile ? 'text-green-500' : 
                  isUploading ? 'text-blue-500' : 
                  'text-gray-500'
                }`}>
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
        </div>
      </div>

      {/* Right Column - Transaction Summary */}
      <div className='lg:col-span-4 col-span-12'>
        <Receipt />
      </div>

      {/* Modals */}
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