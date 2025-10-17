// src/context/SwapContext.js
import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import { exchangeRateService } from '../services/exchangeRateService';
import api from '../services/api';

const SwapContext = createContext();

export function SwapProvider({ children }) {
  const [conversion, setConversion] = useState({
    amountSent: 1,
    currencyFrom: 'USD',
    currencyTo: 'UGX',
    amountReceived: 0,
    rate: 0,
    fees: 0,
    totalAmount: 0,
    rateId: null,
    expiresAt: null,
    deliveryMethod: null,
    deliveryDetails: null,
    paymentMethod: null,
    paymentProof: null,
    paymentProofName: null,
    transactionStatus: null,
    transactionId: null,
    createdAt: null,
  });

  const [loading, setLoading] = useState(false);
  const [rateError, setRateError] = useState(null);
  const [availablePairs, setAvailablePairs] = useState([]);
  const [adminRates, setAdminRates] = useState([]);
  const [transactionHistory, setTransactionHistory] = useState([]);
  const calculationTimeoutRef = useRef(null);
  const lastConversionRequestRef = useRef(null);
  const adminRatesFetchInFlightRef = useRef(false);

  // Fetch available currency pairs
  const fetchCurrencyPairs = useCallback(async () => {
    try {
      const response = await exchangeRateService.getCurrencyPairs();
      setAvailablePairs(response.data);
      return response.data;
    } catch (error) {
      console.error('Error fetching currency pairs:', error);
      setRateError('Failed to load available currencies');
      return [];
    }
  }, []);

  const extractRatesArray = (payload) => {
    if (!payload) return [];
    if (Array.isArray(payload)) return payload;
    if (typeof payload !== 'object') return [];

    const candidates = [
      payload.results,
      payload.data?.results,
      payload.data?.data,
      payload.data?.items,
      payload.data,
      payload.items,
    ];

    const directMatch = candidates.find(Array.isArray);
    if (Array.isArray(directMatch)) {
      return directMatch;
    }

    const nestedMatch = Object.values(payload).find(Array.isArray);
    return Array.isArray(nestedMatch) ? nestedMatch : [];
  };

  const fetchAdminRates = useCallback(async () => {
    if (adminRatesFetchInFlightRef.current) {
      return adminRates;
    }

    try {
      adminRatesFetchInFlightRef.current = true;
      const response = await exchangeRateService.getAdminRates();
      const ratesPayload = response?.data ?? [];
      const normalizedRates = extractRatesArray(ratesPayload);
      const sanitizedRates = Array.isArray(normalizedRates) ? normalizedRates : [];
      setAdminRates(sanitizedRates);
      return sanitizedRates;
    } catch (error) {
      console.error('Error fetching admin exchange rates:', error);
      setAdminRates([]);
      return [];
    } finally {
      adminRatesFetchInFlightRef.current = false;
    }
  }, [adminRates]);

  const getAdminRateForPair = useCallback(
    (fromCurrency, toCurrency, ratesOverride) => {
      if (!fromCurrency || !toCurrency) {
        return null;
      }

      const list = Array.isArray(ratesOverride) ? ratesOverride : adminRates;
      if (!Array.isArray(list) || list.length === 0) {
        return null;
      }

      const normalize = (value) => (value?.toString?.().trim().toUpperCase()) || '';

      const normalizedFrom = normalize(fromCurrency);
      const normalizedTo = normalize(toCurrency);

      return list.find((rate) => {
        const rateFrom = normalize(rate?.currency_from);
        const rateTo = normalize(rate?.currency_to);
        return rateFrom === normalizedFrom && rateTo === normalizedTo;
      }) || null;
    },
    [adminRates]
  );

  // Get current exchange rate
  const fetchExchangeRate = useCallback(async (fromCurrency, toCurrency, amount = 1) => {
    try {
      setLoading(true);
      setRateError(null);

      const normalizeCurrency = (value) => (value?.toString?.().trim().toUpperCase()) || '';
      const normalizedFrom = normalizeCurrency(fromCurrency);
      const normalizedTo = normalizeCurrency(toCurrency);

      let availableAdminRates = adminRates;
      if (!Array.isArray(availableAdminRates) || availableAdminRates.length === 0) {
        availableAdminRates = await fetchAdminRates();
      }

      let adminRateEntry = getAdminRateForPair(normalizedFrom, normalizedTo, availableAdminRates);

      if (!adminRateEntry) {
        const reverseEntry = getAdminRateForPair(normalizedTo, normalizedFrom, availableAdminRates);
        if (reverseEntry) {
          const parsedReverseRate = parseFloat(
            reverseEntry?.rate ??
            reverseEntry?.mid_rate ??
            reverseEntry?.exchange_rate ??
            reverseEntry?.rate_value ??
            0
          );

          if (Number.isFinite(parsedReverseRate) && parsedReverseRate > 0) {
            adminRateEntry = {
              ...reverseEntry,
              rate: 1 / parsedReverseRate,
            };
          }
        }
      }

      if (adminRateEntry) {
        const parsedAdminRate = parseFloat(
          adminRateEntry?.rate ??
          adminRateEntry?.mid_rate ??
          adminRateEntry?.exchange_rate ??
          adminRateEntry?.rate_value ??
          0
        );

        if (Number.isFinite(parsedAdminRate) && parsedAdminRate > 0) {
          const rawFees = parseFloat(adminRateEntry?.fees ?? adminRateEntry?.fee ?? 0);
          const fees = Number.isFinite(rawFees) && rawFees > 0 ? rawFees : 0;
          const receivedAmount = amount * parsedAdminRate;

          return {
            rate: parsedAdminRate,
            receivedAmount,
            fees,
            rateId: adminRateEntry?.id ?? adminRateEntry?.uuid ?? `admin_${normalizedFrom}_${normalizedTo}`,
            expiresAt: adminRateEntry?.expires_at ?? adminRateEntry?.updated_at ?? adminRateEntry?.updatedAt ?? null,
            provider: adminRateEntry?.provider ?? 'admin-rates'
          };
        }
      }

      const params = {
        from_currency: fromCurrency,
        to_currency: toCurrency,
        amount: amount
      };

      const response = await exchangeRateService.convertCurrency(params);
      const rateData = response.data;

      if (!response.data) {
        throw new Error('No data received from convert endpoint');
      }

      // Parse the rate from response
      let rate = 0;
      let receivedAmount = 0;
      let fees = 0;

      if (rateData.rate) {
        rate = parseFloat(rateData.rate);
      } else if (rateData.exchange_rate) {
        rate = parseFloat(rateData.exchange_rate);
      } else if (rateData.converted_amount && amount > 0) {
        receivedAmount = parseFloat(rateData.converted_amount);
        rate = receivedAmount / amount;
      }

      // Get fees if available
      if (rateData.fees) {
        fees = parseFloat(rateData.fees);
      } else if (rateData.total_fees) {
        fees = parseFloat(rateData.total_fees);
      }

      // Fallback to getCurrentRate endpoint
      if (rate === 0) {
        const currentRateResponse = await exchangeRateService.getCurrentRate({
          from_currency: fromCurrency,
          to_currency: toCurrency
        });

        if (currentRateResponse.data && currentRateResponse.data.rate) {
          rate = parseFloat(currentRateResponse.data.rate);
          if (currentRateResponse.data.fees) {
            fees = parseFloat(currentRateResponse.data.fees);
          }
        }
      }

      // Final fallback - use mock rates
      if (rate === 0) {
        const mockRates = {
          'USD-UGX': 3800,
          'USD-NGN': 1500,
          'USD-XAF': 600,
          'UGX-USD': 0.00026,
          'NGN-USD': 0.00067,
          'XAF-USD': 0.001667,
          'UGX-NGN': 0.40,
          'NGN-UGX': 2.50,
          'UGX-XAF': 0.158,
          'XAF-UGX': 6.329,
          'NGN-XAF': 0.40,
          'XAF-NGN': 2.50,
        };

        const pair = `${fromCurrency}-${toCurrency}`;
        rate = mockRates[pair] || 1;
        fees = amount * 0.01;
      }

      return {
        rate: rate,
        receivedAmount: receivedAmount || amount * rate,
        fees: fees,
        rateId: rateData.rate_id || `rate_${Date.now()}`,
        expiresAt: rateData.expires_at || new Date(Date.now() + 5 * 60000).toISOString(),
        provider: rateData.provider || 'system'
      };

    } catch (error) {
      console.error('Error fetching exchange rate:', error);

      // Use fallback rates if API fails
      const fallbackRates = {
        'USD-UGX': 3800,
        'USD-NGN': 1500,
        'USD-XAF': 600,
        'UGX-USD': 0.00026,
        'NGN-USD': 0.00067,
        'XAF-USD': 0.001667,
        'UGX-NGN': 0.40,
        'NGN-UGX': 2.50,
        'UGX-XAF': 0.158,
        'XAF-UGX': 6.329,
        'NGN-XAF': 0.40,
        'XAF-NGN': 2.50,
      };

      const pair = `${fromCurrency}-${toCurrency}`;
      const rate = fallbackRates[pair] || 1;
      const fees = amount * 0.01;

      return {
        rate: rate,
        receivedAmount: amount * rate,
        fees: fees,
        rateId: `fallback_${Date.now()}`,
        expiresAt: new Date(Date.now() + 2 * 60000).toISOString(),
        provider: 'fallback'
      };
    } finally {
      setLoading(false);
    }
  }, [adminRates, fetchAdminRates, getAdminRateForPair]);

  // Check if a currency pair is available
  const isPairAvailable = useCallback((fromCurrency, toCurrency) => {
    if (fromCurrency === toCurrency) return true;
    return availablePairs.some(pair =>
      pair.currency_from === fromCurrency && pair.currency_to === toCurrency
    );
  }, [availablePairs]);

  // Main conversion calculation function
  const calculateConversion = useCallback(async (amount, fromCurrency, toCurrency) => {
    if (calculationTimeoutRef.current) {
      clearTimeout(calculationTimeoutRef.current);
    }

    if (!amount || amount <= 0 || !fromCurrency || !toCurrency) {
      setConversion(prev => ({
        ...prev,
        amountSent: amount || 0,
        currencyFrom: fromCurrency,
        currencyTo: toCurrency,
        amountReceived: 0,
        rate: 0,
        fees: 0,
        totalAmount: 0
      }));
      return;
    }

    // Same currency conversion
    if (fromCurrency === toCurrency) {
      setConversion(prev => ({
        ...prev,
        amountSent: amount,
        currencyFrom: fromCurrency,
        currencyTo: toCurrency,
        amountReceived: amount,
        rate: 1,
        fees: 0,
        totalAmount: amount
      }));
      return;
    }

    try {
      setLoading(true);
      setRateError(null);

      // Update context with new currencies/amount
      setConversion(prev => ({
        ...prev,
        amountSent: amount,
        currencyFrom: fromCurrency,
        currencyTo: toCurrency
      }));

      const rateData = await fetchExchangeRate(fromCurrency, toCurrency, amount);

      if (!rateData || rateData.rate === 0) {
        throw new Error('No rate data available');
      }

      const finalReceivedAmount = rateData.receivedAmount - rateData.fees;

      setConversion(prev => ({
        ...prev,
        amountSent: amount,
        currencyFrom: fromCurrency,
        currencyTo: toCurrency,
        amountReceived: Math.max(0, finalReceivedAmount),
        rate: rateData.rate,
        fees: rateData.fees,
        totalAmount: rateData.receivedAmount,
        rateId: rateData.rateId,
        expiresAt: rateData.expiresAt,
        provider: rateData.provider
      }));

    } catch (error) {
      console.error('Error in calculateConversion:', error);
      setRateError(error.message);

      setConversion(prev => ({
        ...prev,
        amountSent: amount,
        currencyFrom: fromCurrency,
        currencyTo: toCurrency,
        amountReceived: 0,
        rate: 0,
        fees: 0,
        totalAmount: 0
      }));
    } finally {
      setLoading(false);
    }
  }, [fetchExchangeRate]);

  const cancelPendingCalculation = useCallback(() => {
    if (calculationTimeoutRef.current) {
      clearTimeout(calculationTimeoutRef.current);
      calculationTimeoutRef.current = null;
    }
  }, []);

  // Debounced conversion calculation
  const calculateConversionDebounced = useCallback((amount, fromCurrency, toCurrency, options) => {
    const normalizeOptions = (input) => {
      const defaults = { delay: 800, immediate: false, skipIfSame: false, force: false };

      if (typeof input === 'number') {
        return { ...defaults, delay: input };
      }

      if (typeof input === 'object' && input !== null) {
        return { ...defaults, ...input };
      }

      return defaults;
    };

    const config = normalizeOptions(options);
    const args = {
      amount,
      fromCurrency,
      toCurrency
    };

    const lastArgs = lastConversionRequestRef.current;
    const isSameRequest =
      lastArgs &&
      lastArgs.amount === args.amount &&
      lastArgs.fromCurrency === args.fromCurrency &&
      lastArgs.toCurrency === args.toCurrency;

    if (config.skipIfSame && isSameRequest && !config.force) {
      return;
    }

    lastConversionRequestRef.current = args;

    if (config.immediate || config.delay <= 0) {
      cancelPendingCalculation();
      calculateConversion(args.amount, args.fromCurrency, args.toCurrency);
      return;
    }

    cancelPendingCalculation();

    calculationTimeoutRef.current = setTimeout(() => {
      calculateConversion(args.amount, args.fromCurrency, args.toCurrency);
      calculationTimeoutRef.current = null;
    }, config.delay);
  }, [calculateConversion, cancelPendingCalculation]);

  useEffect(() => {
    return () => {
      cancelPendingCalculation();
    };
  }, [cancelPendingCalculation]);

  // Refresh rate for current pair
  const refreshRate = useCallback(async () => {
    await fetchAdminRates();
    return calculateConversion(
      conversion.amountSent,
      conversion.currencyFrom,
      conversion.currencyTo
    );
  }, [conversion, calculateConversion, fetchAdminRates]);

  // Initialize - fetch available pairs on mount
  const initialize = useCallback(async () => {
    await Promise.allSettled([
      fetchCurrencyPairs(),
      fetchAdminRates()
    ]);
  }, [fetchCurrencyPairs, fetchAdminRates]);

  // Clear error
  const clearError = useCallback(() => {
    setRateError(null);
  }, []);

  // Update specific conversion fields
  const updateConversion = useCallback((updates) => {
    setConversion(prev => ({
      ...prev,
      ...updates
    }));
  }, []);

  // Set delivery method
  const setDeliveryMethod = useCallback((method, details = null) => {
    setConversion(prev => ({
      ...prev,
      deliveryMethod: method,
      deliveryDetails: details,
      paymentMethod: null
    }));
  }, []);

  // Set payment method
  const setPaymentMethod = useCallback((method) => {
    setConversion(prev => ({
      ...prev,
      paymentMethod: method
    }));
  }, []);

  // Clear delivery method
  const clearDeliveryMethod = useCallback(() => {
    setConversion(prev => ({
      ...prev,
      deliveryMethod: null,
      deliveryDetails: null,
      paymentMethod: null
    }));
  }, []);

  // Get delivery method display name
  const getDeliveryMethodDisplay = useCallback(() => {
    const methodMap = {
      'bank-transfer': 'Bank Transfer',
      'mobile-money': 'Mobile Money',
      'cash': 'Cash'
    };
    return methodMap[conversion.deliveryMethod] || 'Not selected';
  }, [conversion.deliveryMethod]);

  // Individual setters (can be removed if not used)
  const setSendAmount = useCallback((amount) => {
    setConversion(prev => ({
      ...prev,
      amountSent: amount
    }));
  }, []);

  const setSendCurrency = useCallback((currency) => {
    setConversion(prev => ({
      ...prev,
      currencyFrom: currency
    }));
  }, []);

  const setReceiveCurrency = useCallback((currency) => {
    setConversion(prev => ({
      ...prev,
      currencyTo: currency
    }));
  }, []);

  // Create a new swap transaction
  const createSwap = useCallback(async (transactionPin) => {
    try {
      setLoading(true);

      if (!conversion.amountSent || !conversion.currencyFrom || !conversion.currencyTo) {
        throw new Error('Missing conversion details');
      }

      if (!conversion.deliveryMethod) {
        throw new Error('Delivery method not selected');
      }

      if (!transactionPin) {
        throw new Error('Transaction PIN is required');
      }

      // USE DIRECT API CALL IN CONTEXT (not usePost hook)
      const pinData = {
        pin: transactionPin,
        transactionType: 'swap',
        amount: conversion.amountSent.toString(),
        currencyFrom: conversion.currencyFrom,
        currencyTo: conversion.currencyTo
      };

      console.log('Verifying PIN...', pinData);
      await api.post('/verify-pin', pinData);
      console.log('PIN verified successfully');

      // CONTINUE WITH SWAP CREATION (PIN verified)
      const swapData = {
        amount_sent: conversion.amountSent,
        currency_from: conversion.currencyFrom,
        currency_to: conversion.currencyTo,
        amount_received: conversion.amountReceived,
        exchange_rate: conversion.rate,
        fees: conversion.fees,
        rate_id: conversion.rateId,
        delivery_method: conversion.deliveryMethod,
        delivery_details: conversion.deliveryDetails,
        payment_method: conversion.paymentMethod,
        transaction_pin: transactionPin, // Already verified
        payment_proof: conversion.paymentProof,
        payment_proof_name: conversion.paymentProofName,
        created_at: new Date().toISOString(),
        rate_expires_at: conversion.expiresAt,
        provider: conversion.provider
      };

      // TODO: Replace with actual swap creation API call
      await new Promise(resolve => setTimeout(resolve, 2000));

      const mockResponse = {
        data: {
          id: `swap_${Date.now()}`,
          status: 'pending',
          ...swapData
        }
      };

      setConversion(prev => ({
        ...prev,
        transactionId: mockResponse.data.id,
        transactionStatus: 'pending',
        createdAt: new Date().toISOString()
      }));

      setTransactionHistory(prev => [mockResponse.data, ...prev]);

      return mockResponse.data;

    } catch (error) {
      console.error(' FULL Error creating swap:', error);
      // Handle PIN verification errors specifically
      if (error.response?.status === 401 || error.response?.status === 400) {
        setRateError('Invalid PIN. Please try again.');
      } else {
        setRateError(error.message || 'Failed to create swap');
      }

      throw error;
    } finally {
      setLoading(false);
    }
  }, [conversion]);

  // Validate if swap data is complete for submission
  const validateSwapForSubmission = useCallback(() => {
    const errors = [];

    if (!conversion.amountSent || conversion.amountSent <= 0) {
      errors.push('Amount must be greater than 0');
    }

    if (!conversion.rate || conversion.rate <= 0) {
      errors.push('Invalid exchange rate');
    }

    if (!conversion.deliveryMethod) {
      errors.push('Delivery method not selected');
    }

    // ADD VALIDATION FOR DIFFERENT DELIVERY METHODS
    if (conversion.deliveryMethod === 'bank-transfer') {
      if (!conversion.deliveryDetails?.bank) {
        errors.push('Bank name is required');
      }
      if (!conversion.deliveryDetails?.accountNumber) {
        errors.push('Account number is required');
      }
      if (!conversion.deliveryDetails?.accountName) {
        errors.push('Account name is required');
      }
    }

    // ADD VALIDATION FOR MOBILE MONEY
    if (conversion.deliveryMethod === 'mobile-money') {
      if (!conversion.deliveryDetails?.network) {
        errors.push('Mobile network is required');
      }
      if (!conversion.deliveryDetails?.number) {
        errors.push('Mobile money number is required');
      }
      if (!conversion.deliveryDetails?.name) {
        errors.push('Mobile money account name is required');
      }
    }

    // ADD VALIDATION FOR CASH (if you have it)
    if (conversion.deliveryMethod === 'cash') {
      if (!conversion.deliveryDetails?.receiverName) {
        errors.push('Receiver name is required');
      }
      if (!conversion.deliveryDetails?.receiverPhone) {
        errors.push('Receiver phone number is required');
      }
      if (!conversion.deliveryDetails?.pickupLocation) {
        errors.push('Pickup location is required');
      }
    }

    // Check if rate is expired
    if (conversion.expiresAt && new Date(conversion.expiresAt) < new Date()) {
      errors.push('Exchange rate has expired. Please refresh.');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }, [conversion]);

  // Reset the entire swap context
  const resetSwap = useCallback(() => {
    setConversion({
      amountSent: 1,
      currencyFrom: 'USD',
      currencyTo: 'UGX',
      amountReceived: 0,
      rate: 0,
      fees: 0,
      totalAmount: 0,
      rateId: null,
      expiresAt: null,
      deliveryMethod: null,
      deliveryDetails: null,
      paymentMethod: null,
      paymentProof: null,
      paymentProofName: null,
      transactionStatus: null,
      transactionId: null,
      createdAt: null,
    });
    setRateError(null);
  }, []);

  // Get transaction status display
  const getTransactionStatusDisplay = useCallback(() => {
    const statusMap = {
      'pending': 'Pending',
      'processing': 'Processing',
      'completed': 'Completed',
      'failed': 'Failed'
    };
    return statusMap[conversion.transactionStatus] || 'Unknown';
  }, [conversion.transactionStatus]);

  // Check if rate is still valid
  const isRateValid = useCallback(() => {
    if (!conversion.expiresAt) return true;
    return new Date(conversion.expiresAt) > new Date();
  }, [conversion.expiresAt]);

  // Get time until rate expiration
  const getTimeUntilExpiration = useCallback(() => {
    if (!conversion.expiresAt) return null;

    const now = new Date();
    const expiration = new Date(conversion.expiresAt);
    const diffMs = expiration - now;

    if (diffMs <= 0) return 'Expired';

    const diffMins = Math.floor(diffMs / 60000);
    const diffSecs = Math.floor((diffMs % 60000) / 1000);

    return `${diffMins}m ${diffSecs}s`;
  }, [conversion.expiresAt]);


  const value = {
    // State
    conversion,
    loading,
    rateError,
    availablePairs,
    adminRates,
    transactionHistory,

    // Conversion Actions
    calculateConversion,
    calculateConversionDebounced,
    refreshRate,
    initialize,
    clearError,
    isPairAvailable,

    // Delivery & Payment Methods
    setDeliveryMethod,
    setPaymentMethod,
    clearDeliveryMethod,
    getDeliveryMethodDisplay,

    // Individual Setters
    setSendAmount,
    setSendCurrency,
    setReceiveCurrency,

    // Transaction Management
    createSwap,
    updateConversion,
    resetSwap,

    // Validation & Utilities
    validateSwapForSubmission,
    getTransactionStatusDisplay,
    isRateValid,
    getTimeUntilExpiration,

    // Status
    isValid: validateSwapForSubmission().isValid,
    validationErrors: validateSwapForSubmission().errors
  };

  return (
    <SwapContext.Provider value={value}>
      {children}
    </SwapContext.Provider>
  );
}

export function useSwap() {
  const context = useContext(SwapContext);
  if (!context) {
    throw new Error('useSwap must be used within a SwapProvider');
  }
  return context;
}