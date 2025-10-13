// src/components/BankTransfer.js
import React, { useCallback, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import FormRow from '../Components/molecules/FormRow';
import Button from '../Components/atoms/Button';
import disabledArrow from "../assets/disabledarrow.png";
import ArrowUp from '../Components/atoms/ArrowUp';
import { useNavigate } from 'react-router-dom';
import { useSwap } from '../context/SwapContext';
import useGet from '../hooks/useGet';

export default function BankTransfer() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { setDeliveryMethod, updateConversion, conversion } = useSwap();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    bank: '',
    accountNumber: '',
    accountName: '',
    narration: ''
  });

  const [isFetchingAccountName, setIsFetchingAccountName] = useState(false);
  const [accountLookupError, setAccountLookupError] = useState(null);
  const lastLookupRef = useRef({ accountNumber: '', bank: '' });

  // Use useGet hook to fetch banks
  const { data: banksData, loading: loadingBanks, error: bankError } = useGet(
    '/banks/',
    {},
    [], 
    { manual: false } // Auto-fetch on mount
  );

  useEffect(() => {
    // Set delivery method when component mounts
    setDeliveryMethod('bank-transfer');
  }, [setDeliveryMethod]);



  const getBankCode = (bank) => bank?.bankCode ?? bank?.bank_code ?? bank?.code ?? '';

  // Helper function to extract banks array from the actual API structure
  const getBanksArray = () => {
    const list = banksData?.raw_data?.data?.data?.bankList;

    if (!Array.isArray(list)) return [];

    const seenCodes = new Set();

    return list.filter((bank) => {
      const code = getBankCode(bank);

      if (!code) return true;

      if (seenCodes.has(code)) {
        return false;
      }

      seenCodes.add(code);
      return true;
    });
  };

  const banksArray = getBanksArray();

  const fetchAccountName = useCallback(async (accountNumber, bankCode) => {
    if (!accountNumber || accountNumber.length !== 11 || !bankCode) {
      return;
    }

    if (
      lastLookupRef.current.accountNumber === accountNumber &&
      lastLookupRef.current.bank === bankCode
    ) {
      return;
    }

    setIsFetchingAccountName(true);
    setAccountLookupError(null);

    try {
      lastLookupRef.current = { accountNumber, bank: bankCode };

      const payload = new FormData();
      payload.append('account_number', accountNumber);
      payload.append('bank_code', bankCode);

      const response = await axios.post(
        'https://api2.speedax.app/api/other-banks-enquiry-out',
        payload,
        {
          headers: {
            Accept: 'application/json'
          }
        }
      );

      const resolvedName =
        response?.data?.data?.customer?.account?.name ||
        response?.data?.data?.account_name ||
        response?.data?.data?.accountName ||
        response?.data?.account?.name ||
        response?.data?.account_name ||
        response?.data?.accountName ||
        '';

        console.log('Account name resolved:', resolvedName);

      if (resolvedName) {
        setFormData((prev) => ({
          ...prev,
          accountName: resolvedName.toUpperCase()
        }));
      } else {
        lastLookupRef.current = { accountNumber, bank: bankCode };
        setAccountLookupError('Account name not found. Please retry or contact support.');
        setFormData((prev) => ({ ...prev, accountName: '' }));
      }
    } catch (error) {
      console.error('Failed to verify account name:', error);
      lastLookupRef.current = { accountNumber, bank: bankCode };
      setAccountLookupError('Unable to verify the account name right now. Please try again shortly.');
      setFormData((prev) => ({ ...prev, accountName: '' }));
    } finally {
      setIsFetchingAccountName(false);
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    const sanitizedValue = (() => {
      if (name === 'accountNumber') {
        return value.replace(/\D/g, '').slice(0, 11);
      }
      if (name === 'accountName') {
        return value.toUpperCase();
      }

      console.log('Input change:', { name, value });
      return value;
    })();

    const nextFormData = {
      ...formData,
      [name]: sanitizedValue
    };

    console.log('Form data updated:', value, nextFormData);

    if (name === 'accountNumber' && sanitizedValue.length < 11) {
      nextFormData.accountName = '';
      lastLookupRef.current = { accountNumber: '', bank: '' };
      setAccountLookupError(null);
    }

    if (name === 'accountName') {
      setAccountLookupError(null);
    }

    if (name === 'bank') {
      lastLookupRef.current = { accountNumber: '', bank: '' };
      nextFormData.accountName = '';
      setAccountLookupError(null);
    }

    setFormData(nextFormData);

  };

  useEffect(() => {
    if (formData.accountNumber.length === 11 && formData.bank) {
      fetchAccountName(formData.accountNumber, formData.bank);
    }
  }, [formData.accountNumber, formData.bank, fetchAccountName]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting) return; // Prevent double submission

    setIsSubmitting(true);

    try {
      console.log('Saving bank transfer details:', formData);

      // Get selected bank name for display - using bankCode and bankName
      const selectedBank = banksArray.find(bank => getBankCode(bank) === formData.bank);

      // Save beneficiary details to context
      updateConversion({
        deliveryDetails: {
          ...formData,
          bankName: selectedBank?.bankName || selectedBank?.bank_name || selectedBank?.name || formData.bank,
          type: 'bank-transfer'
        }
      });

      // Wait for state to update
      await new Promise(resolve => setTimeout(resolve, 150));

      // Additional safety check - verify data was saved
      if (conversion.deliveryDetails?.accountName === formData.accountName) {
        console.log('State update verified, navigating...');
        navigate('payment-method');
      } else {
        console.log('State not updated yet, waiting...');
        await new Promise(resolve => setTimeout(resolve, 100));
        navigate('payment-method');
      }
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setIsSubmitting(false);
    }
  }

  const isFormValid = formData.bank && formData.accountNumber.length === 11 && formData.accountName;

  return (
    <div className='md:pt-2 px-[2.5%] overflow-x-hidden'>
      <h2 className='text-[var(--primary-color)] text-5xl font-bold '>Bank Transfer</h2>
      <p className='text-[var(--gray1-color)] text-[.9rem] pt-4'>Input Beneficiary Details</p>

      <form onSubmit={handleSubmit} className='mt-6 mb-8 flex flex-col gap-y-6 w-sm text-[var(--primary-color)] '>
        {/* Bank Select Field with API Data */}
        <div className="flex flex-col gap-2">
          <label htmlFor="bank" className="text-[1rem] font-medium text-[var(--gray2-color)]">
            Bank
          </label>

          <select
            id="bank"
            name="bank"
            value={formData.bank}
            onChange={handleChange}
            className="w-full px-4 py-4 rounded shadow focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-[#F7F7F7] text-gray-800 placeholder:text-[.9rem] placeholder:text-gray-300 disabled:bg-gray-100 disabled:cursor-not-allowed"
            required
            disabled={loadingBanks}
          >
            <option value="">
              {loadingBanks ? 'Loading banks...' : bankError ? 'Failed to load banks' : 'Select Bank'}
            </option>

            {/* Safe mapping using banksArray with correct property names */}
            {banksArray.map((bank, index) => (
              <option
                key={`${getBankCode(bank) || 'bank'}-${index}`}
                value={getBankCode(bank)}
              >
                {bank.bankName ?? bank.bank_name ?? bank.name ?? 'Unnamed Bank'}
              </option>
            ))}
          </select>

          {bankError && (
            <div className="flex flex-col gap-2">
              <p className="text-red-500 text-sm">
                {bankError.includes('500') ? 'Bank service temporarily unavailable' : bankError}
              </p>
            </div>
          )}
        </div>

        <div className='flex flex-col gap-2'>
          <FormRow
            name="accountNumber"
            value={formData.accountNumber}
            onChange={handleChange}
            labelText='Account Number'
            type='text'
            formVariant='standard'
            placeholder="e.g. 12345678901"
            required
            inputProps={{
              inputMode: 'numeric',
              pattern: '[0-9]*',
              maxLength: 11
            }}
          />
        </div>

        <div className='flex flex-col gap-2'>
          <FormRow
            name="accountName"
            value={isFetchingAccountName && !formData.accountName ? 'Resolving…' : formData.accountName}
            onChange={() => {}}
            labelText='Account Name'
            type='text'
            formVariant='standard'
            placeholder="Account name will auto-fill"
            required
            inputProps={{
              autoComplete: 'off',
              readOnly: true,
              disabled: true,
              tabIndex: -1,
              'aria-readonly': true,
              'aria-busy': isFetchingAccountName
            }}
            inputClassName='cursor-not-allowed bg-[#ECECEC] text-[var(--primary-color)] disabled:text-[var(--primary-color)] disabled:opacity-100'
          />

          {isFetchingAccountName && (
            <div className='flex items-center gap-2 text-sm text-[var(--primary-color)]'>
              <span className='inline-block w-4 h-4 border-2 border-[var(--primary-color)] border-t-transparent rounded-full animate-spin' aria-hidden='true'></span>
              <span>Resolving account name…</span>
            </div>
          )}
        </div>

        {accountLookupError && (
          <p className='text-sm text-red-500 -mt-4'>{accountLookupError}</p>
        )}

        <FormRow
          name="narration"
          value={formData.narration}
          onChange={handleChange}
          labelText='Narration'
          type='text'
          formVariant='standard'
          placeholder="e.g. Housing Allowance"
        />

        <div className='md:w-[180px] w-[200px]'>
          <Button
            label={isSubmitting ? 'Saving...' : isFetchingAccountName ? 'Verifying...' : 'Continue'}
            buttonVariant={isFormValid && !isSubmitting && !isFetchingAccountName ? 'primary' : 'disabled'}
            image={!isFormValid || isSubmitting || isFetchingAccountName ? <img src={disabledArrow} alt="arrow" className='w-4 h-4' /> : <ArrowUp />}
            type="submit"
            disabled={!isFormValid || isSubmitting || loadingBanks || isFetchingAccountName}
          />
        </div>
      </form>
    </div>
  );
}