import axios from 'axios';

const DEFAULT_LOOKUP_URL = 'https://api2.speedax.app/api/other-banks-enquiry-out';
const ACCOUNT_NUMBER_LENGTH = 10;
const accountNameCache = new Map();

const extractAccountName = (payload) => {
  if (!payload || typeof payload !== 'object') {
    return '';
  }

  const directMatch =
    payload.accountName ||
    payload.account_name ||
    payload.account?.name ||
    payload.name ||
    payload.customer?.account?.name ||
    payload.customer?.name;

  if (directMatch) {
    return directMatch;
  }

  if (payload.data) {
    return extractAccountName(payload.data);
  }

  return '';
};

const normalizeAccountNumber = (accountNumber) => {
  if (typeof accountNumber !== 'string' && typeof accountNumber !== 'number') {
    return '';
  }

  return String(accountNumber).replace(/\D/g, '').slice(0, ACCOUNT_NUMBER_LENGTH);
};

export const bankService = {
  async resolveAccountName(accountNumber, bankCode, options = {}) {
    const sanitizedAccountNumber = normalizeAccountNumber(accountNumber);

    if (sanitizedAccountNumber.length !== ACCOUNT_NUMBER_LENGTH) {
      const error = new Error('Account number must be 11 digits');
      error.code = 'INVALID_ACCOUNT_NUMBER';
      throw error;
    }

    if (!bankCode) {
      const error = new Error('Bank code is required');
      error.code = 'BANK_CODE_REQUIRED';
      throw error;
    }

    const cacheKey = `${bankCode}:${sanitizedAccountNumber}`;
    if (!options.force && accountNameCache.has(cacheKey)) {
      return {
        accountName: accountNameCache.get(cacheKey),
        source: 'cache'
      };
    }

    const lookupUrl = options.lookupUrl || import.meta.env.VITE_BANK_ACCOUNT_LOOKUP_URL || DEFAULT_LOOKUP_URL;

    const payload = new FormData();
    payload.append('account_number', sanitizedAccountNumber);
    payload.append('bank_code', bankCode);

    const response = await axios.post(lookupUrl, payload, {
      headers: {
        Accept: 'application/json'
      },
      timeout: options.timeout ?? 20000,
      signal: options.signal
    });

    console.log('BankService - resolveAccountName response:', response.data);

    const resolvedName = extractAccountName(response?.data);
    const normalizedName = typeof resolvedName === 'string' ? resolvedName.trim() : '';

    if (!normalizedName) {
      const error = new Error('Account name not found for the provided details');
      error.code = 'ACCOUNT_NAME_NOT_FOUND';
      throw error;
    }

    const uppercaseName = normalizedName.toUpperCase();
    accountNameCache.set(cacheKey, uppercaseName);

    return {
      accountName: uppercaseName,
      source: 'network'
    };
  },

  clearAccountCache() {
    accountNameCache.clear();
  }
};

export default bankService;
