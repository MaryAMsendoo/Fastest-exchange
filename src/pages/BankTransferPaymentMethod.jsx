// Import React hooks and necessary components/assets
import React, { useRef, useState } from 'react';
import Label from '../Components/atoms/Label';
import { Copy } from 'lucide-react';
import Button from '../Components/atoms/Button';
import ArrowUp from '../Components/atoms/ArrowUp';
import disabledArrow from "../assets/disabledarrow.png";
import Receipt from '../Components/molecules/Receipt';
import TransactionPinModal from '../Components/molecules/TransactionPinModal';
import TransactionStatusModal from '../Components/molecules/TransactionStatusModal';
import { useNavigate } from 'react-router-dom';
import { useDeliveryContext } from '../Components/auth/DeliveryContext';

export default function BankTransferPaymentMethod() {
  const [copiedField, setCopiedField] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [message, setMessage] = useState('PDF/JPG | Max 5MB');
  const [showMal, setShowModal] = useState(false);
  const [showTransactionStatus, setShowTransactionStatus] = useState(false);
  const navigage = useNavigate();
  const {formData} = useDeliveryContext();

  // Ref to trigger the hidden file input
  const fileInputRef = useRef(null);

  // Function to copy text to clipboard
  const handleCopy = (fieldKey, text) => {
    navigator.clipboard.writeText(text)
      .then(() => {
        setCopiedField(fieldKey); // Mark field as copied
        setTimeout(() => {
          setCopiedField(''); // Reset after 1 second
        }, 1000);
      })
      .catch(err => {
        console.error('Failed to copy: ', err);
      });
  };

  // Function to handle file selection
  const handleFileChange = (e) => {
    const file = e.target.files[0]; // Get selected file

    if (file) {
      // Allow only PDF and image files
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
        setMessage('Only PDF and JPG/PNG files are allowed');
        return;
      }

      // Limit file size to 5MB
      if (file.size > 5 * 1024 * 1024) {
        setMessage('File size must be less than 5MB');
        return;
      }

      // Save valid file in state
      setSelectedFile(file);
      setMessage('Uploaded successfully');
      console.log('Selected file:', file);
    }
  };

  // Function to open hidden file input
  const triggerFileSelect = () => {
    fileInputRef.current.click();
  };

  const handleContinue = () => {
    if (selectedFile) {
      setShowModal(true);
    }
  }

   const handlePinEntered = (pin) => {
    console.log('Entered PIN:', pin);
    setShowModal(false);
    setShowTransactionStatus(true); // Show transaction status modal
  };

  const handleTransactionStatusClose = () => {
    setShowTransactionStatus(false);
    navigage('/dashboard'); // Redirect to dashboard
  }

  //  const sendingCurrency = formData.swap?.sendingCurrency || '';
  const receivingCurrency = formData.swap?.receivingCurrency || '';
  const bank = formData.bank?.bank || 'N/A';
  const receiverName = formData.bank?.accountName || 'N/A';
  const receiverNumber = formData.bank?.accountNumber || 'N/A';
  const narration = formData.bank?.narration || 'N/A'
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
              {/* Show 'Copied' if this field was just copied */}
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
              {/* Show 'Copied' if this field was just copied */}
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

          {/* Upload Proof of Payment Button */}
          <div className='w-[300px]'>
            <Button
              label={selectedFile ? 'File Selected' : 'Upload Proof of Payment'}
              style={{ fontSize: "13px" }}
              image={<ArrowUp />}
              onClick={triggerFileSelect} // When clicked, open file selector
            />
            {/* File instructions */}
            <p className={`${selectedFile ? 'text-green-500' : 'text-gray-700 text-sm font-[00] mt-1'}`}>{message}</p>

            {/* Hidden File Input */}
            <input
              type="file"
              ref={fileInputRef}
              style={{ display: 'none' }}
              onChange={handleFileChange}
              accept=".pdf,.jpg,.jpeg,.png"
            />
          </div>

          {/* Disabled Continue Button */}
          <div className='w-[300px] md:w-[200px]'>
            <Button
              label='Continue'
              buttonVariant={selectedFile ? 'primary' : 'disabled'}
              image={selectedFile ? <ArrowUp /> : <img src={disabledArrow} />}
              onClick={selectedFile ? handleContinue : null} />
          </div>
        </div>
      </div>

      {/* receipt */}
      <div className='lg:col-span-4 col-span-12'>
        <Receipt 
        value1={receiverName} 
        value2={receiverNumber} 
        value3={bank} 
        value4={narration} 
        label1={`Receiver ${receivingCurrency} Account Name`}
        label2={`Receiver ${receivingCurrency} Account Number`}
        label3={`Receiver ${receivingCurrency} Bank`}
        />
        
      </div>

      {showMal && <TransactionPinModal
        onContinue={handlePinEntered}
        onCancel={() => setShowModal(false)}
        title='Enter Pin'
        message='Enter your trasaction pin to validate the transaction' />}

        <div>
          {showTransactionStatus && <TransactionStatusModal currentStep={1} onClose={handleTransactionStatusClose}/>}
        </div>
    </div>
  );
}
