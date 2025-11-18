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
  const [isBankDropdownOpen, setIsBankDropdownOpen] = useState(false);
  const [bankSearchTerm, setBankSearchTerm] = useState('');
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
  const bankDropdownRef = useRef(null);
  const bankSearchInputRef = useRef(null);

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

  const selectedBank = useMemo(() => (
    banksArray.find((bank) => getBankCode(bank) === formData.bank) || null
  ), [banksArray, formData.bank, getBankCode]);

  const filteredBanks = useMemo(() => {
    const query = bankSearchTerm.trim().toLowerCase();

    if (!query) {
      return banksArray;
    }

    return banksArray.filter((bank) => {
      const name = getBankName(bank).toLowerCase();
      const code = getBankCode(bank).toLowerCase();
      return name.includes(query) || code.includes(query);
    });
  }, [banksArray, bankSearchTerm, getBankCode, getBankName]);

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
    // Only fetch account names for Nigerian NGN bank transfers.
    const toCurrency = (conversion?.currencyTo || '').toString().trim().toUpperCase();

    if (toCurrency !== 'NGN') return;

    if (formData.accountNumber.length === ACCOUNT_NUMBER_LENGTH && formData.bank) {
      fetchAccountName(formData.accountNumber, formData.bank);
    }
  }, [formData.accountNumber, formData.bank, fetchAccountName, conversion?.currencyTo]);

  useEffect(() => {
    if (!isBankDropdownOpen) {
      return undefined;
    }

    const handleClickOutside = (event) => {
      if (bankDropdownRef.current && !bankDropdownRef.current.contains(event.target)) {
        setIsBankDropdownOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsBankDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isBankDropdownOpen]);

  useEffect(() => {
    if (isBankDropdownOpen) {
      bankSearchInputRef.current?.focus();
    }
  }, [isBankDropdownOpen]);

  // Reset bank form fields when the receiving currency is not NGN per business rule:
  // only Nigerian (NGN) bank transfers require beneficiary validation.
  // Note: we used to clear bank fields for non-NGN. Now we keep these fields
  // editable as plain inputs for non-NGN currencies per new business rule.

  // NOTE: Manual account validation button removed - account name lookup runs
  // automatically once a full account number and bank are entered (for NGN).

  const toggleBankDropdown = () => {
    if (loadingBanks) {
      return;
    }

    setIsBankDropdownOpen((prev) => {
      const next = !prev;

      if (!prev) {
        setBankSearchTerm('');
      }

      return next;
    });
  };

  const handleBankSelect = (bank) => {
    const bankCode = getBankCode(bank);

    if (!bankCode) {
      return;
    }

    handleChange({ target: { name: 'bank', value: bankCode } });
    setIsBankDropdownOpen(false);
    setBankSearchTerm('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting) return; // Prevent double submission

    setIsSubmitting(true);

    try {
      // Get selected bank name for display - using bankCode and bankName
      // Save beneficiary details to context
      // Only include bank details for Nigerian NGN transfers; otherwise use empty details.
      const toCurrency = (conversion?.currencyTo || '').toString().trim().toUpperCase();

      // If NGN, keep the bank selection object; otherwise store free-text bank
      // as bankName so the receipt can display it. We always include the
      // type so downstream flows know this is a bank transfer.
      const deliveryDetails = {
        ...formData,
        bankName:
          toCurrency === 'NGN'
            ? (selectedBank?.bankName || selectedBank?.bank_name || selectedBank?.name || formData.bank)
            : formData.bank,
        type: 'bank-transfer'
      };

      updateConversion({ deliveryDetails });

      navigate('/dashboard/swap/payment-method');
      // Wait for state to update
      await new Promise(resolve => setTimeout(resolve, 150));

      navigate('/dashboard/swap/payment-method');
    } catch (err) {
      console.error('Error saving bank transfer details', err);
      setAccountLookupError('Unable to save these details right now. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Only require account details if NGN destination
  const isFormValid = (() => {
    const toCurrency = (conversion?.currencyTo || '').toString().trim().toUpperCase();
    if (toCurrency === 'NGN') {
      return formData.bank && formData.accountNumber.length === ACCOUNT_NUMBER_LENGTH && formData.accountName;
    }

    return true;
  })();

  // No visible manual validate button: auto-lookup enables/disabled state controlled
  // by existing `isFetchingAccountName` and `formData` state.

  return (
    <div className='mx-auto md:mx-0 w-full pt-20 md:pt-12 overflow-x-hidden'>
      <h2 className='text-[var(--primary-color)] md:text-5xl text-4xl font-bold '>Bank Transfer</h2>
      <p className='text-[var(--gray1-color)] text-[1rem] pt-4'>Input Beneficiary Details</p>

      <form onSubmit={handleSubmit} className='mt-6 mb-8 flex flex-col gap-y-6 w-full max-w-sm md:mx-0 text-[var(--primary-color)]'>
        {/* Bank Select Field with API Data */}
        <div className="flex flex-col gap-2">
          <label htmlFor="bank" className="text-base md:text-[1rem] font-medium text-[var(--gray2-color)]">
            Bank
          </label>

          {/* Bank input: show dropdown bank list for NGN, otherwise show a normal text input. */}
          { (conversion?.currencyTo || '').toString().trim().toUpperCase() === 'NGN' ? (
            <>
              <input type="hidden" name="bank" value={formData.bank} />

              <div className="relative" ref={bankDropdownRef}>
                <button
                  type="button"
                  onClick={toggleBankDropdown}
                  className="w-full px-4 py-4 rounded shadow flex items-center justify-between gap-4 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-[#F7F7F7] text-gray-800 text-base md:text-sm disabled:opacity-70 disabled:cursor-not-allowed"
                  disabled={loadingBanks}
                  aria-haspopup="listbox"
                  aria-expanded={isBankDropdownOpen}
                >
                  <span className="truncate text-left">
                    {loadingBanks
                      ? 'Loading banks...'
                      : bankError
                        ? 'Failed to load banks'
                        : selectedBank
                          ? getBankName(selectedBank)
                          : 'Select Bank'}
                  </span>
                  <svg
                    className={`w-4 h-4 transition-transform ${isBankDropdownOpen ? 'rotate-180' : ''}`}
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <path d="M5.25 8.25L12 15.75L18.75 8.25" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>

                {isBankDropdownOpen && (
                  <div className="absolute z-20 mt-2 w-full bg-white border border-gray-200 rounded-lg shadow-lg">
                    {loadingBanks ? (
                      <div className="px-4 py-3 text-sm text-gray-500">Loading banks...</div>
                    ) : bankError ? (
                      <div className="px-4 py-3 text-sm text-red-500">
                        {bankError.includes('500') ? 'Bank service temporarily unavailable' : bankError}
                      </div>
                    ) : (
                      <>
                        <div className="p-3 border-b border-gray-100">
                          <input
                            ref={bankSearchInputRef}
                            type="text"
                            value={bankSearchTerm}
                            onChange={(event) => setBankSearchTerm(event.target.value)}
                            placeholder="Search banks"
                            className="w-full px-3 py-2 text-sm border border-gray-200 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                            aria-label="Search banks"
                          />
                        </div>
                        <div className="max-h-60 overflow-y-auto">
                          {filteredBanks.length === 0 ? (
                            <p className="px-4 py-3 text-sm text-gray-500">No banks found.</p>
                          ) : (
                            filteredBanks.map((bank) => {
                              const code = getBankCode(bank);
                              const name = getBankName(bank);
                              const isActive = code === formData.bank;

                              return (
                                <button
                                  key={`bank-option-${code}`}
                                  type="button"
                                  onClick={() => handleBankSelect(bank)}
                                  className={`w-full px-4 py-3 text-left text-sm transition-colors ${isActive ? 'bg-[#E8F3FF] text-[var(--primary-color)] font-medium' : 'text-gray-800'} hover:bg-[#F0F5FF]`}
                                  role="option"
                                  aria-selected={isActive}
                                >
                                  <span className="block truncate">{name}</span>
                                </button>
                              );
                            })
                          )}
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            </>
          ) : (
            <FormRow
              name="bank"
              value={formData.bank}
              onChange={handleChange}
              labelText="Bank"
              type="text"
              formVariant="standard"
              placeholder="Bank name"
              required={false}
              inputClassName="w-full text-base"
            />
          )}

          {bankError && !isBankDropdownOpen && (
            <div className="flex flex-col gap-2">
              <p className="text-red-500 text-sm">
                {bankError.includes('500') ? 'Bank service temporarily unavailable' : bankError}
              </p>
            </div>
          )}
        </div>

        {/* Account Number Section */}
        <div className='flex flex-col gap-2'>
          <div className='flex flex-col md:flex-row md:items-end gap-3'>
            {/* Account Number Input */}
            <div className='flex-1 w-full'>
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
                inputClassName='w-full text-base'
              />
            </div>

            {/* Validate Account Button */}
            {/* <div className='w-full md:w-[220px]'>
              <Button
                type='button'
                label={isFetchingAccountName ? 'Validating…' : 'Validate account'}
                buttonVariant={canValidateAccount ? 'secondary' : 'disabled'}
                onClick={handleValidateAccount}
                disabled={!canValidateAccount}
                className='w-full h-[52px] md:h-[56px] border border-[var(--primary-color)] text-[var(--primary-color)] font-normal shadow-sm text-sm md:text-base'
              />
            </div> */}
          </div>
        </div>

        {/* Account Name Field */}
        <div className='flex flex-col gap-2'>
          <FormRow
            name="accountName"
            value={isFetchingAccountName && !formData.accountName ? 'Resolving…' : formData.accountName}
            onChange={(event) => handleChange(event)}
            labelText='Account Name'
            type='text'
            formVariant='standard'
            placeholder={ (conversion?.currencyTo || '').toString().trim().toUpperCase() === 'NGN' ? "Account name will auto-fill" : "Account name" }
            required={(conversion?.currencyTo || '').toString().trim().toUpperCase() === 'NGN'}
            inputProps={{
              autoComplete: 'off',
              readOnly: (conversion?.currencyTo || '').toString().trim().toUpperCase() === 'NGN',
              disabled: (conversion?.currencyTo || '').toString().trim().toUpperCase() === 'NGN',
              tabIndex: (conversion?.currencyTo || '').toString().trim().toUpperCase() === 'NGN' ? -1 : 0,
              'aria-readonly': (conversion?.currencyTo || '').toString().trim().toUpperCase() === 'NGN',
              'aria-busy': isFetchingAccountName
            }}
            inputClassName={`w-full ${ (conversion?.currencyTo || '').toString().trim().toUpperCase() === 'NGN' ? 'cursor-not-allowed bg-[#ECECEC] text-[var(--primary-color)] disabled:text-[var(--primary-color)] disabled:opacity-100' : '' } text-base`}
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

        {/* Account Lookup Error */}
        {accountLookupError && (
          <p className='text-sm text-red-500 -mt-4'>{accountLookupError}</p>
        )}

        {/* Narration Field */}
        <div className='flex flex-col gap-2'>
          <FormRow
            name="narration"
            value={formData.narration}
            onChange={handleChange}
            labelText='Narration'
            type='text'
            formVariant='standard'
            placeholder="e.g. Housing Allowance"
            inputClassName='w-full text-base'
          />
        </div>

        {/* Submit Button */}
        <div className='w-full mt-8'>
          <Button
            label={isSubmitting ? 'Saving...' : isFetchingAccountName ? 'Verifying...' : 'Continue'}
            buttonVariant={isFormValid && !isSubmitting && !isFetchingAccountName ? 'primary' : 'disabled'}
            image={!isFormValid || isSubmitting || isFetchingAccountName ? <img src={disabledArrow} alt="arrow" className='w-6 h-6 md:w-8 md:h-8' /> : <ArrowUp />}
            type="submit"
            disabled={!isFormValid || isSubmitting || loadingBanks || isFetchingAccountName}
            className='w-full h-[52px] md:h-[56px] text-base font-normal shadow-md'
          />
        </div>
      </form>
    </div>
  );
}