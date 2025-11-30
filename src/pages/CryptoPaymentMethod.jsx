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
import { getPaymentMethods } from '../services/endPoints';
import Label from '../Components/atoms/Label';
import { useSwap } from '../context/SwapContext';
import { useKyc } from '../context/KycContext';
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
  
  const { checkAndProceed } = useKyc();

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

  // Add state for image loading errors
  const [imageErrors, setImageErrors] = useState(new Set());
  const [allImagesFailed, setAllImagesFailed] = useState(false);

  // Crypto network configurations
  const cryptoNetworks = [
    { id: 'trc20', label: 'USDT - TRC 20', walletAddress: 'TFFa8jMDM8FsThNKYsq7ti5c84BhnRZEMy' },
    { id: 'erc20', label: 'USDT - ERC 20', walletAddress: '0x742d35Cc6634C0532925a3b8Df89A5f5B7f1e8B4' },
    { id: 'bep20', label: 'USDT - BEP 20', walletAddress: '0x742d35Cc6634C0532925a3b8Df89A5f5B7f1e8B4' }
  ];

  const [apiCryptoMethods, setApiCryptoMethods] = useState([]);
  const [filteredCryptoMethods, setFilteredCryptoMethods] = useState([]);
  const [selectedCryptoMethod, setSelectedCryptoMethod] = useState(null);

  // Set payment method when component mounts or network changes
  useEffect(() => {
    setPaymentMethod(selectedCryptoNetwork);
  }, [selectedCryptoNetwork, setPaymentMethod]);

  // If we already have delivery details from the previous step, set the selected network
  useEffect(() => {
    if (conversion?.deliveryDetails?.type) {
      setSelectedCryptoNetwork(conversion.deliveryDetails.type);
    }
  }, [conversion?.deliveryDetails?.type]);

  // Fetch crypto methods from API and map them to networks
  useEffect(() => {
    let isActive = true;
    const fetchCrypto = async () => {
      try {
        const res = await getPaymentMethods();
        const methods = res?.data || [];

        // Filter for crypto entries
        const cryptos = methods.filter(m => (m?.type || '').toString().toLowerCase() === 'crypto' && m.is_active);

        if (!isActive) return;

        // Map to internal network IDs and prefer labels containing the network name
        const parsed = cryptos.map(m => {
          const label = m.label || '';
          const lower = label.toLowerCase();
          let id = 'trc20';
          if (lower.includes('bep')) id = 'bep20';
          else if (lower.includes('erc')) id = 'erc20';
          else if (lower.includes('trc')) id = 'trc20';

          return {
            ...m,
            networkId: id,
            walletAddress: m.address || m.bank || ''
          };
        });

        setApiCryptoMethods(parsed);
        setFilteredCryptoMethods(parsed);

        // If API provided a selected type that matches our current selection, use it
        if (parsed.length > 0) {
          const defaultNetwork = parsed[0].networkId || 'trc20';
          setSelectedCryptoNetwork(defaultNetwork);
          const selectedCrypto = parsed[0];
          setSelectedCryptoMethod(selectedCrypto);
          
          // Store the selected crypto method details in context
          updateConversion({
            paymentMethodDetails: {
              type: 'crypto',
              network: defaultNetwork,
              walletAddress: selectedCrypto?.walletAddress || selectedCrypto?.address || selectedCrypto?.bank,
              label: selectedCrypto?.label,
              provider: selectedCrypto?.provider,
              id: selectedCrypto?.id,
            }
          });
        }
      } catch (error) {
        console.warn('Failed to fetch crypto methods', error);
      }
    };

    fetchCrypto();
    return () => { isActive = false };
  }, [conversion.currencyFrom, updateConversion]);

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

  // Handle image loading errors
  const handleImageError = (providerId) => {
    setImageErrors(prev => {
      const newErrors = new Set(prev).add(providerId);
      
      // Check if ALL images have failed to load
      if (filteredCryptoMethods.length > 0 && newErrors.size === filteredCryptoMethods.length) {
        setAllImagesFailed(true);
      }
      
      return newErrors;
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
      // Check KYC requirement for transactions >= 200,000 NGN equivalent
      checkAndProceed(
        conversion.amountSent,
        conversion.currencyFrom,
        { type: 'crypto' },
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
  // prefer API methods if found
  const networksToShow = apiCryptoMethods?.length > 0 ? apiCryptoMethods : cryptoNetworks;

  // current wallet address based on selected network
  const current = networksToShow.find(network => (network.networkId || network.id) === selectedCryptoNetwork);
  const walletAddress = current?.walletAddress || current?.address || current?.bank || '';
  const selectedAddress = selectedCryptoMethod?.address || selectedCryptoMethod?.bank || walletAddress;

  // Combined loading state
  const isLoading = loading || isUploading;

  // Check if we have valid crypto methods to display
  const hasValidCryptoMethods = filteredCryptoMethods && filteredCryptoMethods.length > 0;

  // Check if we should show "No available payment details"
  const shouldShowNoPaymentDetails = !hasValidCryptoMethods || allImagesFailed;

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
        <div className='mb-8 p-2'>
          {/* Crypto providers list - similar to Mobile Money */}
          {shouldShowNoPaymentDetails ? (
            // Show message when no crypto methods OR all images failed
            <div className="flex items-center justify-center py-8">
              <div className="text-center">
                <p className="text-gray-500 text-lg">No available payment details at the moment</p>
                <p className="text-gray-400 text-sm mt-2">Please check back later or try another payment method</p>
              </div>
            </div>
          ) : (
            <div className='flex gap-2 overflow-x-auto mt-4'>
              {filteredCryptoMethods.map((pm) => {
                const activePm = pm?.id === selectedCryptoMethod?.id;

                return (
                  <button
                    key={pm.id}
                    type='button'
                    onClick={() => {
                      setSelectedCryptoMethod(pm);
                      setSelectedCryptoNetwork(pm.networkId || pm.id || 'trc20');
                      setPaymentMethod(pm.networkId || pm.id || 'trc20');
                      // preserve any existing delivery details (e.g. recipient name) when selecting a provider
                      updateConversion({
                        deliveryDetails: {
                          ...(conversion?.deliveryDetails || {}),
                          address: pm.address || pm.bank || '',
                          provider: pm.provider || pm.label,
                          type: pm.networkId || 'trc20'
                        },
                        paymentMethodDetails: {
                          type: 'crypto',
                          network: pm.networkId || pm.id || 'trc20',
                          walletAddress: pm.walletAddress || pm.address || pm.bank,
                          label: pm.label,
                          provider: pm.provider,
                          id: pm.id,
                        }
                      });
                    }}
                    className={`flex items-center gap-2 px-3 py-1 rounded-md border ${activePm ? 'border-blue-500 bg-blue-50' : 'border-gray-200'} cursor-pointer`}
                    >
                    
                      <img 
                        src={pm.image || '/src/assets/svg/usdt.svg'} 
                        alt={pm.provider || pm.label || 'crypto provider'} 
                        className='w-5 h-5 rounded-full object-contain'
                        onError={() => handleImageError(pm.id)}
                      />
                    
                    <span className='text-[.85rem] font-[600]'>{pm.provider || pm.label}</span>
                  </button>
                );
              })}

              <button type='button' onClick={() => {
                if (!filteredCryptoMethods?.length) return;
                const idx = Math.floor(Math.random() * filteredCryptoMethods.length);
                const selectedCrypto = filteredCryptoMethods[idx];
                setSelectedCryptoMethod(selectedCrypto);
                setSelectedCryptoNetwork(selectedCrypto.networkId || 'trc20');
                // Store the newly selected crypto method details in context
                updateConversion({
                  paymentMethodDetails: {
                    type: 'crypto',
                    network: selectedCrypto.networkId || 'trc20',
                    walletAddress: selectedCrypto.walletAddress || selectedCrypto.address || selectedCrypto.bank,
                    label: selectedCrypto.label,
                    provider: selectedCrypto.provider,
                    id: selectedCrypto.id,
                  }
                });
              }} className='text-[.85rem] rounded-md border border-gray-200 px-3 py-1 hover:bg-gray-50'>Change provider</button>
            </div>
          )}
        </div>

        {/* Only show payment instructions if we have valid methods AND images loaded successfully */}
        {!shouldShowNoPaymentDetails && selectedCryptoMethod && (
          <div className='bg-white rounded-lg p-4 mb-6'>
            <h3 className='text-[var(--primary-color)] text-xl font-bold mb-4'>How to send using crypto</h3>
            
            {/* Step 1 */}
            <div className='mb-4'>
              <h4 className='text-primary-400 mb-2'>Step 1</h4>
              <p className='font-bold text-primary-900 mb-4 '>
                Kindly make the transfer to the wallet address below as shown in the transaction summary
              </p>
              
              {/* Wallet Address */}
              <div className='bg-gray-50 rounded-lg p-4 relative'>
                {/* small icon beside the address (not watermark) */}
                <label className='block text-sm font-medium text-gray-700 mb-2 relative z-20'>Wallet Address</label>
                <div className='flex items-center justify-start bg-white px-3 py-2 rounded relative z-10'>
                  <img
                    src={selectedCryptoMethod?.image || '/src/assets/svg/btc.svg'}
                    alt={selectedCryptoMethod?.provider || 'qr code'}
                    className='w-24 h-24 object-contain mr-4 select-none'
                    onError={(e) => {
                      e.target.src = '/src/assets/svg/usdt.svg';
                    }}
                  />

                  <div className='flex items-center'>
                    <span className='font-mono text-sm break-all text-center'>{selectedAddress || walletAddress}</span>
                    <button
                      type='button'
                      onClick={() => handleCopy('wallet', selectedAddress || walletAddress)}
                      className='ml-2 p-1 hover:bg-gray-100 rounded'
                      aria-label='Copy wallet address'
                    >
                      <Copy size={16} className="text-gray-500" />
                    </button>
                  </div>
                </div>
                {copiedField === 'wallet' && (
                  <p className='text-green-600 text-xs mt-1'>Copied to clipboard!</p>
                )}
              </div>
            </div>

            {/* Step 2 */}
            <div>
              <h4 className='text-primary-400 mb-2'>Step 2</h4>
              <p className='font-bold text-primary-900 mb-4'>Attach screenshot of proof and continue</p>
              
              {/* File Upload Section */}
              <div className='flex gap-2 md:flex-row flex-col'>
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
        )}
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