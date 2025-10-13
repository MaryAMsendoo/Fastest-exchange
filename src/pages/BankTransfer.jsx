// src/components/BankTransfer.js
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import FormRow from '../Components/molecules/FormRow';
import Button from '../Components/atoms/Button';
import disabledArrow from "../assets/disabledarrow.png";
import ArrowUp from '../Components/atoms/ArrowUp';
import { useNavigate } from 'react-router-dom';
import { useSwap } from '../context/SwapContext';
import useGet from '../hooks/useGet';
import { bankService } from '../services/bankService';

const ACCOUNT_NUMBER_LENGTH = 10;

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
  const [accountLookupSuccess, setAccountLookupSuccess] = useState('');
  const lastSuccessfulLookupRef = useRef({ accountNumber: '', bank: '' });
  const activeLookupRef = useRef({ controller: null, key: null });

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


  const getBankCode = useCallback((bank) => (
    bank?.bankCode ?? bank?.bank_code ?? bank?.code ?? bank?.bank_id ?? ''
  ), []);

  const getBankName = useCallback((bank) => (
    bank?.bankName ?? bank?.bank_name ?? bank?.name ?? bank?.BankName ?? 'Unnamed Bank'
  ), []);

  const banksArray = useMemo(() => {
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
      return [];
    }

    const seenCodes = new Set();

    return sourceList
      .filter((bank) => {
        const code = getBankCode(bank);

        if (!code) {
          return false;
        }

        if (seenCodes.has(code)) {
          return false;
        }

        seenCodes.add(code);
        return true;
      })
      .sort((a, b) => getBankName(a).localeCompare(getBankName(b)));
  }, [banksData, getBankCode, getBankName]);

  const fetchAccountName = useCallback(async (accountNumber, bankCode, { force = false } = {}) => {
    const trimmedAccountNumber = accountNumber?.replace(/\D/g, '') ?? '';

    if (trimmedAccountNumber.length !== ACCOUNT_NUMBER_LENGTH || !bankCode) {
      return;
    }

    if (
      !force &&
      lastSuccessfulLookupRef.current.accountNumber === trimmedAccountNumber &&
      lastSuccessfulLookupRef.current.bank === bankCode
    ) {
      return;
    }

    if (activeLookupRef.current.controller) {
      activeLookupRef.current.controller.abort();
    }

    const controller = new AbortController();
    const requestKey = `${bankCode}:${trimmedAccountNumber}`;
    activeLookupRef.current = { controller, key: requestKey };

    setIsFetchingAccountName(true);
    setAccountLookupError(null);
    setAccountLookupSuccess('');

    try {
      const { accountName } = await bankService.resolveAccountName(
        trimmedAccountNumber,
        bankCode,
        {
          force,
          signal: controller.signal
        }
      );

      if (activeLookupRef.current.key !== requestKey) {
        return;
      }

      setFormData((prev) => ({
        ...prev,
        accountName
      }));
      lastSuccessfulLookupRef.current = { accountNumber: trimmedAccountNumber, bank: bankCode };
      setAccountLookupSuccess('Account verified successfully.');
    } catch (error) {
      if (error?.name === 'CanceledError' || error?.name === 'AbortError' || error?.code === 'ERR_CANCELED') {
        return;
      }

      if (activeLookupRef.current.key !== requestKey) {
        return;
      }

      lastSuccessfulLookupRef.current = { accountNumber: '', bank: '' };
      setFormData((prev) => ({ ...prev, accountName: '' }));

      if (error?.code === 'ACCOUNT_NAME_NOT_FOUND') {
        setAccountLookupError('Account name not found. Please confirm the account details.');
      } else if (error?.code === 'INVALID_ACCOUNT_NUMBER' || error?.code === 'BANK_CODE_REQUIRED') {
        setAccountLookupError(error.message);
      } else {
        setAccountLookupError('Unable to verify the account name right now. Please try again shortly.');
      }
    } finally {
      if (activeLookupRef.current.key === requestKey) {
        setIsFetchingAccountName(false);
        activeLookupRef.current = { controller: null, key: null };
      }
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    const sanitizedValue = (() => {
      if (name === 'accountNumber') {
        return value.replace(/\D/g, '').slice(0, ACCOUNT_NUMBER_LENGTH);
      }
      if (name === 'accountName') {
        return value.toUpperCase();
      }

      return value;
    })();

    const nextFormData = {
      ...formData,
      [name]: sanitizedValue
    };

    if (name === 'accountNumber') {
      if (sanitizedValue.length < ACCOUNT_NUMBER_LENGTH) {
        nextFormData.accountName = '';
        lastSuccessfulLookupRef.current = { accountNumber: '', bank: '' };
        setAccountLookupError(null);
        setAccountLookupSuccess('');
      } else if (sanitizedValue !== lastSuccessfulLookupRef.current.accountNumber) {
        nextFormData.accountName = '';
        setAccountLookupSuccess('');
      }
    }

    if (name === 'accountName') {
      setAccountLookupError(null);
    }

    if (name === 'bank') {
      lastSuccessfulLookupRef.current = { accountNumber: '', bank: '' };
      nextFormData.accountName = '';
      setAccountLookupError(null);
      setAccountLookupSuccess('');
    }

    setFormData(nextFormData);
  };

  useEffect(() => {
    if (formData.accountNumber.length === ACCOUNT_NUMBER_LENGTH && formData.bank) {
      fetchAccountName(formData.accountNumber, formData.bank);
    }
  }, [formData.accountNumber, formData.bank, fetchAccountName]);

  const handleValidateAccount = useCallback(() => {
    fetchAccountName(formData.accountNumber, formData.bank, { force: true });
  }, [fetchAccountName, formData.accountNumber, formData.bank]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting) return; // Prevent double submission

    setIsSubmitting(true);

    try {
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

      navigate('payment-method');
    } catch (error) {
      setAccountLookupError('Unable to save these details right now. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  const isFormValid = formData.bank && formData.accountNumber.length === ACCOUNT_NUMBER_LENGTH && formData.accountName;
  const canValidateAccount = formData.bank && formData.accountNumber.length === ACCOUNT_NUMBER_LENGTH && !isFetchingAccountName && !loadingBanks;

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
                {getBankName(bank)}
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
          <div className='flex flex-col md:flex-row md:items-end gap-3'>
            <div className='flex-1'>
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
                  maxLength: ACCOUNT_NUMBER_LENGTH
                }}
              />
            </div>

            <div className='md:w-[220px] w-full'>
              <Button
                type='button'
                label={isFetchingAccountName ? 'Validating…' : 'Validate account'}
                buttonVariant={canValidateAccount ? 'secondary' : 'disabled'}
                onClick={handleValidateAccount}
                disabled={!canValidateAccount}
                className='h-[52px] md:h-[56px] border border-[var(--primary-color)] text-[var(--primary-color)] font-normal shadow-sm md:mt-0 mt-1'
              />
            </div>
          </div>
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

          {accountLookupSuccess && !isFetchingAccountName && !accountLookupError && (
            <p className='text-sm text-green-600'>{accountLookupSuccess}</p>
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

        <div className='w-full md:max-w-sm mt-8'>
          <Button
            label={isSubmitting ? 'Saving...' : isFetchingAccountName ? 'Verifying...' : 'Continue'}
            buttonVariant={isFormValid && !isSubmitting && !isFetchingAccountName ? 'primary' : 'disabled'}
            image={!isFormValid || isSubmitting || isFetchingAccountName ? <img src={disabledArrow} alt="arrow" className='w-4 h-4' /> : <ArrowUp />}
            type="submit"
            disabled={!isFormValid || isSubmitting || loadingBanks || isFetchingAccountName}
            className='h-[52px] md:h-[56px] text-base font-normal shadow-md'
          />
        </div>
      </form>
    </div>
  );
}