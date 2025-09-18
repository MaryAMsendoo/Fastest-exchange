import React, { useState, useEffect } from "react";
import Receipt from "../Components/molecules/Receipt";
import Label from "../Components/atoms/Label";
import { useNavigate } from "react-router-dom";
import Button from "../Components/atoms/Button";
import ArrowUp from "../Components/atoms/ArrowUp";
import TransactionPinModal from "../Components/molecules/TransactionPinModal";
import TransactionStatusModal from "../Components/molecules/TransactionStatusModal";
import { useSwap } from "../Components/context/SwapContext";
import { toast } from 'react-toastify';

export default function CashPaymentMethod() {
  const [showModal, setShowModal] = useState(false);
  const [showTransactionStatus, setShowTransactionStatus] = useState(false);
  const [isValidating, setIsValidating] = useState(true);
  const navigate = useNavigate();
  
  const { 
    cashDetails, 
    createSwap, 
    loading, 
    validateSwapData,
    conversion 
  } = useSwap();

  // Check if user has completed previous steps
  useEffect(() => {
    const checkValidation = () => {
      setIsValidating(true);
      
      if (!validateSwapData()) {
        toast.error("Please complete the cash pickup details first");
        navigate('/dashboard/swap/delivery-method/cash', { 
          replace: true
        });
        return;
      }
      
      setIsValidating(false);
    };

    checkValidation();
  }, [validateSwapData, navigate]);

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
    navigate("/dashboard/transactions");
  };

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

  return (
    <div>
      <div className="grid grid-cols-12 gap-4">
        <div className="lg:col-span-8 col-span-12 pt-4">
          <div className="flex flex-col gap-4 text-[var(--primary-color)] font-[600] text-[.8rem]">
            <h5>How to complete cash pickup</h5>

            <div>
              <Label text="Step 1" />
              <p>
                <span className="text-[var(--secondary-color)]">
                  Contact our agent to arrange cash pickup via:{" "}
                </span>{" "}
                hello@fastest.exchange{" "}
                <span className="text-[var(--secondary-color)]">
                  or Call:
                </span>{" "}
                +256780433930
              </p>
            </div>

            <div>
              <Label text="Step 2" />
              <p>
                Provide the transaction reference number to our agent
              </p>
            </div>

            <div>
              <Label text="Step 3" />
              <p>
                Receiver must present valid ID for verification at pickup
              </p>
            </div>

            {/* Continue Button */}
            <div className="w-[300px] md:w-[200px]">
              <Button
                label={loading ? 'Processing...' : 'Complete Transaction'}
                buttonVariant="primary"
                image={!loading && <ArrowUp />}
                onClick={() => setShowModal(true)}
                disabled={loading}
              />
            </div>
          </div>
        </div>

        {/* receipt section */}
        <div className="lg:col-span-4 col-span-12">
          <Receipt
            value1={cashDetails?.receiverName}
            value2={cashDetails?.receiverPhone}
            value3={cashDetails?.pickupLocation}
            value4={cashDetails?.additionalInstructions}
            label1={`Receiver's Name`}
            label2={`Receiver's Phone`}
            label3={`Pickup Location`}
            label4={`Instructions`}
          />
        </div>
      </div>

      {showModal && (
        <TransactionPinModal
          onContinue={handlePinEntered}
          onCancel={() => setShowModal(false)}
          title="Enter Pin"
          message="Enter your transaction pin to complete the cash pickup transaction"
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