// import React, { useState } from 'react'
// import Receipt from '../Components/molecules/Receipt'
// import Label from '../Components/atoms/Label'
// import { useNavigate } from 'react-router-dom';
// import { useRef } from 'react';
// import Button from '../Components/atoms/Button';
// import ArrowUp from '../Components/atoms/ArrowUp';
// import disabledArrow from "../assets/disabledarrow.png";
// import TransactionPinModal from '../Components/molecules/TransactionPinModal';
// import TransactionStatusModal from '../Components/molecules/TransactionStatusModal';
// import { useDeliveryContext } from '../Components/auth/DeliveryContext';

// export default function CashPaymentMethod() {
//     const [selectedFile, setSelectedFile] = useState(null);
//     const [message, setMessage] = useState('PDF/JPG | Max 5MB');
//     const [showMal, setShowModal] = useState(false);
//     const [showTransactionStatus, setShowTransactionStatus] = useState(false);
//     const navigage = useNavigate();
//     const { formData } = useDeliveryContext();

//     // Ref to trigger the hidden file input
//     const fileInputRef = useRef(null);

//     // Function to copy text to clipboard
//     const handleCopy = (fieldKey, text) => {
//         navigator.clipboard.writeText(text)
//             .then(() => {
//                 setCopiedField(fieldKey); // Mark field as copied
//                 setTimeout(() => {
//                     setCopiedField(''); // Reset after 1 second
//                 }, 1000);
//             })
//             .catch(err => {
//                 console.error('Failed to copy: ', err);
//             });
//     };

//     // Function to handle file selection
//     const handleFileChange = (e) => {
//         const file = e.target.files[0]; // Get selected file

//         if (file) {
//             // Allow only PDF and image files
//             const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
//             if (!allowedTypes.includes(file.type)) {
//                 setMessage('Only PDF and JPG/PNG files are allowed');
//                 return;
//             }

//             // Limit file size to 5MB
//             if (file.size > 5 * 1024 * 1024) {
//                 setMessage('File size must be less than 5MB');
//                 return;
//             }

//             // Save valid file in state
//             setSelectedFile(file);
//             setMessage('Uploaded successfully');
//             console.log('Selected file:', file);
//         }
//     };

//     // Function to open hidden file input
//     const triggerFileSelect = () => {
//         fileInputRef.current.click();
//     };

//     const handleContinue = () => {
//         if (selectedFile) {
//             setShowModal(true);
//         }
//     }

//     const handlePinEntered = (pin) => {
//         console.log('Entered PIN:', pin);
//         setShowModal(false);
//         setShowTransactionStatus(true); // Show transaction status modal
//     };

//     const handleTransactionStatusClose = () => {
//         setShowTransactionStatus(false);
//         navigage('/dashboard'); // Redirect to dashboard
//     }

//     const recipientName = formData.cash?.recipientName || 'N/A';
//     const recipientId = formData.cash?.recipientIdNumber || 'N/A';
//     const recipientNumber = formData.cash?.phoneNumber || 'N/A';
//     const narration = formData.cash?.narration || 'N/A'

//     return (
//         <div>
//             <div className='grid grid-cols-12 gap-4'>
//                 <div className='lg:col-span-8 col-span-12 pt-4'>
//                     <div className='flex flex-col gap-4 text-[var(--primary-color)] font-[600] text-[.8rem]'>
//                         <h5>How to make payment using Cash</h5>

//                         <div>
//                             <Label text='Step 1' />
//                             <p><span className='text-[var(--secondary-color)]'> Contact our agent to drop cash at our agency location via: </span> hello@fastest.exchange <span className='text-[var(--secondary-color)]'>or Call:</span> +256780433930</p>
//                         </div>

//                         <div>
//                             <Label text='Step 2' />
//                             <p>Upload Proof of Payment</p>
//                         </div>

//                         <div>
//                             <p className='text-[var(--secondary-color)]'>*A transaction fee of 5,000 UGX for amount below 1,000,000 and 2% for amounts above 1,000,0000 applies</p>
//                         </div>

//                         {/* Upload and Continue Buttons Section */}
//                         <div className='flex gap-4 md:flex-row flex-col'>

//                             {/* Upload Proof of Payment Button */}
//                             <div className='w-[300px]'>
//                                 <Button
//                                     label={selectedFile ? 'File Selected' : 'Upload Proof of Payment'}
//                                     style={{ fontSize: "13px" }}
//                                     image={<ArrowUp />}
//                                     onClick={triggerFileSelect} // When clicked, open file selector
//                                 />
//                                 {/* File instructions */}
//                                 <p className={`${selectedFile ? 'text-green-500' : 'text-gray-700 text-sm font-[00] mt-1'}`}>{message}</p>

//                                 {/* Hidden File Input */}
//                                 <input
//                                     type="file"
//                                     ref={fileInputRef}
//                                     style={{ display: 'none' }}
//                                     onChange={handleFileChange}
//                                     accept=".pdf,.jpg,.jpeg,.png"
//                                 />
//                             </div>

//                             {/* Disabled Continue Button */}
//                             <div className='w-[300px] md:w-[200px]'>
//                                 <Button
//                                     label='Continue'
//                                     buttonVariant={selectedFile ? 'primary' : 'disabled'}
//                                     image={selectedFile ? <ArrowUp /> : <img src={disabledArrow} />}
//                                     onClick={selectedFile ? handleContinue : null} />
//                             </div>
//                         </div>
//                     </div>


//                 </div>


//                 {/* receipt section */}
//                 <div className='lg:col-span-4 col-span-12'>
//                     <Receipt
//                         value1={recipientName}
//                         value2={recipientId}
//                         value3={recipientNumber}
//                         value4={narration} 
//                         label1={`Receiver's Name`}
//                         label2={`Receiver's ID Number`}
//                         label3={`Receiver's Phone Number`}
//                         />
//                 </div>
//             </div>

//             {showMal && <TransactionPinModal
//                 onContinue={handlePinEntered}
//                 onCancel={() => setShowModal(false)}
//                 title='Enter Pin'
//                 message='Enter your trasaction pin to validate the transaction' />}

//             <div>
//                 {showTransactionStatus && <TransactionStatusModal currentStep={1} onClose={handleTransactionStatusClose} />}
//             </div>
//         </div>
//     )
// }







import React, { useState } from "react";
import Receipt from "../Components/molecules/Receipt";
import Label from "../Components/atoms/Label";
import { useNavigate } from "react-router-dom";
import Button from "../Components/atoms/Button";
import ArrowUp from "../Components/atoms/ArrowUp";
import disabledArrow from "../assets/disabledarrow.png";
import TransactionPinModal from "../Components/molecules/TransactionPinModal";
import TransactionStatusModal from "../Components/molecules/TransactionStatusModal";
import { useDeliveryContext } from "../Components/auth/DeliveryContext";

export default function CashPaymentMethod() {
  const [showMal, setShowModal] = useState(false);
  const [showTransactionStatus, setShowTransactionStatus] = useState(false);
  const navigate = useNavigate();
  const { formData } = useDeliveryContext();

  const handlePinEntered = (pin) => {
    console.log("Entered PIN:", pin);
    setShowModal(false);
    setShowTransactionStatus(true); // Show transaction status modal
  };

  const handleTransactionStatusClose = () => {
    setShowTransactionStatus(false);
    navigate("/dashboard"); // Redirect to dashboard
  };

  const recipientName = formData.cash?.recipientName || "N/A";
  const recipientId = formData.cash?.recipientIdNumber || "N/A";
  const recipientNumber = formData.cash?.phoneNumber || "N/A";
  const narration = formData.cash?.narration || "N/A";

  return (
    <div>
      <div className="grid grid-cols-12 gap-4">
        <div className="lg:col-span-8 col-span-12 pt-4">
          <div className="flex flex-col gap-4 text-[var(--primary-color)] font-[600] text-[.8rem]">
            <h5>How to make payment using Cash</h5>

            <div>
              <Label text="Step 1" />
              <p>
                <span className="text-[var(--secondary-color)]">
                  {" "}
                  Contact our agent to drop cash at our agency location via:{" "}
                </span>{" "}
                hello@fastest.exchange{" "}
                <span className="text-[var(--secondary-color)]">
                  or Call:
                </span>{" "}
                +256780433930
              </p>
            </div>

            

            {/* Updated Continue Button */}
            <div className="w-[300px] md:w-[200px]">
              <Button
                label="Continue"
                buttonVariant="primary"
                image={<ArrowUp />}
                onClick={() => setShowModal(true)} // Proceed to the PIN modal
              />
            </div>
          </div>
        </div>

        {/* receipt section */}
        <div className="lg:col-span-4 col-span-12">
          <Receipt
            value1={recipientName}
            value2={recipientId}
            value3={recipientNumber}
            value4={narration}
            label1={`Receiver's Name`}
            label2={`Receiver's ID Number`}
            label3={`Receiver's Phone Number`}
          />
        </div>
      </div>

      {showMal && (
        <TransactionPinModal
          onContinue={handlePinEntered}
          onCancel={() => setShowModal(false)}
          title="Enter Pin"
          message="Enter your transaction pin to validate the transaction"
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

