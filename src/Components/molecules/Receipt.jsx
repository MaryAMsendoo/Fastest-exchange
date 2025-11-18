// src/components/Receipt.js
import React, { useEffect, useMemo } from 'react';
import { SendIcon } from 'lucide-react';
import Button from '../atoms/Button';
import { useSwap } from '../../context/SwapContext'; 
import { useNavigate } from 'react-router-dom';
import useGet from '../../hooks/useGet';

const getBankCode = (bank) => bank?.bankCode ?? bank?.bank_code ?? bank?.code ?? bank?.bank_id ?? '';
const getBankName = (bank) => bank?.bankName ?? bank?.bank_name ?? bank?.name ?? bank?.BankName ?? 'Unnamed Bank';

const buildBankCodeMap = (banksData) => {
  if (!banksData) {
    return new Map();
  }

  const potentialLists = [
    banksData?.raw_data?.data?.data?.bankList,
    banksData?.raw_data?.data?.bankList,
    banksData?.data?.data?.bankList,
    banksData?.data?.bankList,
    banksData?.bankList,
    Array.isArray(banksData) ? banksData : null
  ];

  const sourceList = potentialLists.find(Array.isArray);

  if (!Array.isArray(sourceList)) {
    return new Map();
  }

  const map = new Map();

  sourceList.forEach((bank) => {
    const code = getBankCode(bank);
    if (!code) {
      return;
    }

    const normalizedCode = String(code).trim();
    if (!normalizedCode || map.has(normalizedCode)) {
      return;
    }

    map.set(normalizedCode, getBankName(bank));
  });

  return map;
};

const formatAmount = (amount) => {
  if (amount === null || amount === undefined) {
    return 'N/A';
  }

  const numericAmount = typeof amount === 'number'
    ? amount
    : Number.parseFloat(String(amount).replace(/,/g, ''));

  if (!Number.isFinite(numericAmount)) {
    return 'N/A';
  }

  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(numericAmount);
};

export default function Receipt() {
  const { conversion } = useSwap();
  const navigate = useNavigate();
  
  const handleEdit = () => {
    navigate(-1);
  }

  // Extract values from SwapContext with fallbacks
  const amountSending = conversion?.amountSent || 'N/A';
  const amountReceiving = conversion?.amountReceived || 'N/A';
  const sendingCurrency = conversion?.currencyFrom || '';
  const receivingCurrency = conversion?.currencyTo || '';
  const deliveryDetails = conversion?.deliveryDetails || {};
  const bankCode = deliveryDetails?.bank || '';
  const contextBankName = deliveryDetails?.bankName || '';
  const shouldFetchBankName = conversion?.deliveryMethod === 'bank-transfer' && !!bankCode && !contextBankName;

  const {
    data: banksData,
    loading: loadingBanks,
    error: bankFetchError,
    refetch: refetchBanks
  } = useGet('/banks/', {}, [], { manual: true });

  useEffect(() => {
    if (shouldFetchBankName && !banksData && !loadingBanks && !bankFetchError) {
      refetchBanks().catch(() => {});
    }
  }, [shouldFetchBankName, banksData, loadingBanks, bankFetchError, refetchBanks]);

  const banksByCode = useMemo(() => buildBankCodeMap(banksData), [banksData]);

  const resolvedBankName = useMemo(() => {
    if (contextBankName) {
      return contextBankName;
    }

    const normalizedCode = bankCode ? String(bankCode).trim() : '';
    if (!normalizedCode) {
      return 'N/A';
    }

    const nameFromMap = banksByCode.get(normalizedCode);
    if (nameFromMap) {
      return nameFromMap;
    }

    if (loadingBanks && shouldFetchBankName) {
      return 'Loading bank name...';
    }

    if (bankFetchError && shouldFetchBankName) {
      return 'Bank info unavailable';
    }

    return normalizedCode;
  }, [contextBankName, bankCode, banksByCode, loadingBanks, bankFetchError, shouldFetchBankName]);

  // Get dynamic labels and values based on delivery method
  const getDeliveryFields = () => {
    switch (conversion?.deliveryMethod) {
      case 'bank-transfer':
        return [
          { 
            label: `Receiver Account Name`, 
            value: deliveryDetails.accountName || 'N/A' 
          },
          { 
            label: `Receiver Account Number`, 
            value: deliveryDetails.accountNumber || 'N/A' 
          },
          { 
            label: `Receiver Bank`, 
            value: resolvedBankName 
          },
          { 
            label: 'Narration', 
            value: deliveryDetails.narration || 'No narration' 
          }
        ];
      
      case 'mobile-money':
        const networkMap = {
          'mtn': 'MTN Mobile Money',
          'airtel': 'Airtel Money'
        };
        return [
          { 
            label: `Receiver Name`, 
            value: deliveryDetails.name || 'N/A' 
          },
          { 
            label: `Receiver Number`, 
            value: deliveryDetails.number || 'N/A' 
          },
          { 
            label: `Receiver Network`, 
            value: networkMap[deliveryDetails.network] || deliveryDetails.network || 'N/A' 
          },
          { 
            label: 'Narration', 
            value: deliveryDetails.narration || 'No narration' 
          }
        ];
      
      case 'cash':
        return [
          { 
            label: 'Location', 
            value: deliveryDetails.location || 'N/A' 
          },
          { 
            label: 'Recipient’s Name', 
            value: deliveryDetails.recipientName || 'N/A' 
          },
          {
            label: 'Recipient’s Phone Number', 
            value: deliveryDetails.recipientPhone || 'N/A'
          },
          { 
            label: 'Narration', 
            value: deliveryDetails.additionalInfo || 'No additional info' 
          }

        ];
      
      case 'bep20':
      case 'erc20':
      case 'trc20':
        return [
          {
            label: 'Network',
            value: conversion?.deliveryMethod || 'N/A'
          },
          {
            label: 'Wallet Address',
            value: deliveryDetails.address || 'N/A'
          },
          {
            label: 'Receiver',
            value: deliveryDetails.accountName || deliveryDetails.name || 'N/A'
          },
          {
            label: 'Narration',
            value: deliveryDetails.narration || 'No narration'
          }
        ];

      default:
        return [
          { 
            label: 'Delivery Details', 
            value: 'Not configured' 
          }
        ];
    }
  };

  const deliveryFields = getDeliveryFields();

  return (
    <div className='bg-white border border-[#e6ecfb] rounded-[28px] shadow-xl shadow-[#0b1c39]/5 p-6 sm:p-8 text-[#0b1c39]'>
      <div className='flex flex-col gap-6'>
        <div>
          <h5 className='text-[#002861] text-xl font-semibold'>Transaction Summary</h5>
          <p className='text-[#6a789b] text-sm mt-1'>Please confirm your order details</p>
        </div>

        <div className='space-y-4'>
          <div className='flex items-center justify-between gap-4 rounded-2xl border border-[#dbe3fa] bg-[#f4f6ff] px-5 py-4'>
            <div>
              <p className='text-xs uppercase tracking-[0.28em] text-[#6c7aa6]'>You are Sending</p>
              <p className='text-xl font-semibold text-[#002861] mt-1'>{formatAmount(amountSending)} {sendingCurrency}</p>
            </div>
            <div className='flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-md shadow-[#b4c3eb]/40'>
              <SendIcon size={20} className='text-[#D61F7E]' />
            </div>
          </div>

          <div className='flex items-center justify-between gap-4 rounded-2xl border border-[#dbe3fa] bg-[#f4f6ff] px-5 py-4'>
            <div>
              <p className='text-xs uppercase tracking-[0.28em] text-[#6c7aa6]'>They will Receive</p>
              <p className='text-xl font-semibold text-[#002861] mt-1'>{formatAmount(amountReceiving)} {receivingCurrency}</p>
            </div>
            <div className='flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-md shadow-[#b4c3eb]/40'>
              <SendIcon size={20} className='text-[#2BA8FF]' />
            </div>
          </div>
        </div>

        <div className='space-y-4'>
          <div>
            <p className='text-xs uppercase tracking-[0.28em] text-[#6c7aa6]'>Agent</p>
            <p className='text-base font-medium mt-1 text-[#0b1c39]'>Fastest By Gandaria</p>
          </div>

          {deliveryFields.map((field, index) => (
            <div key={index}>
              <p className='text-xs uppercase tracking-[0.28em] text-[#6c7aa6]'>{field.label}</p>
              <p className='text-base font-medium mt-1 text-[#11204a]'>{field.value}</p>
            </div>
          ))}
        </div>

        <Button
          label='Edit Details'
          buttonVariant='secondary'
          onClick={handleEdit}
          className='mt-2 border-[#dbe3fa] text-[#002861] hover:bg-[#f4f6ff]'
        />
      </div>
    </div>
  );
}