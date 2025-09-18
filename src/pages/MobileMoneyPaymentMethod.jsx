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

export default function MobileMoneyPaymentMethod() {
  const {
    conversion,
    mobileMoneyDetails,
    setPaymentProof,
    createSwap,
    loading,
    validateSwapData
  } = useSwap();

  const [copiedField, setCopiedField] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [message, setMessage] = useState('PDF/JPG | Max 5MB');
  const [showModal, setShowModal] = useState(false);
  const [showTransactionStatus, setShowTransactionStatus] = useState(false);
  const [isValidating, setIsValidating] = useState(true);
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  // Check if user has completed previous steps
  useEffect(() => {
    const checkValidation = () => {
      setIsValidating(true);
      
      if (!validateSwapData()) {
        toast.error("Please complete the mobile money details first");
        navigate('/dashboard/swap/delivery-method/mobile-money', { 
          replace: true
        });
        return;
      }
      
      setIsValidating(false);
    };

    checkValidation();
  }, [validateSwapData, navigate]);

  // Show loading while validating
  if (isValidating) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Checking your details...</p>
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
      // Error handled in createSwap
    }
  };

  const handleTransactionStatusClose = () => {
    setShowTransactionStatus(false);
    navigate('/dashboard/transactions');
  }

  return (
    <div>
      <div className='grid grid-cols-12 gap-4'>
        <div className='lg:col-span-8 col-span-12 pt-4'>
          <div className='flex flex-col gap-4 text-[var(--primary-color)] font-[600] text-[.8rem]'>
            <h5>How to make payment using mobile money</h5>

            <div>
              <Label text='Step 1' />
              <p>Dial *165*3#</p>
            </div>

            <div>
              <Label text='Step 2' />
              <p>Enter the merchant code 109693 (GANDARIA VENTURES LIMITED) with the applicable charge to complete payment</p>
            </div>

            <div>
              <Label text='Step 3' />
              <p>Upload Proof of Payment</p>
            </div>

            <div>
              <p className='text-[var(--secondary-color)]'>*A transaction fee of 5,000 UGX for amount below 1,000,000 and 2% for amounts above 1,000,0000 applies</p>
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
        </div>

        {/* receipt section */}
        <div className='lg:col-span-4 col-span-12'>
          <Receipt
            value1={mobileMoneyDetails?.name}
            value2={mobileMoneyDetails?.number}
            value3={mobileMoneyDetails?.network}
            value4={mobileMoneyDetails?.narration}
            label1={`Receiver ${conversion?.currencyTo || ''} MOMO Name`}
            label2={`Receiver ${conversion?.currencyTo || ''} MOMO Number`}
            label3={`Receiver ${conversion?.currencyTo || ''} MOMO Network`}
          />
        </div>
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

      <div>
        {showTransactionStatus && (
          <TransactionStatusModal 
            currentStep={1} 
            onClose={handleTransactionStatusClose} 
          />
        )}
      </div>
    </div>
  );
}