// src/context/SwapContext.js
import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import { exchangeRateService } from '../services/exchangeRateService';
import api from '../services/api';
// NOTE: createTransaction endpoint is not used here, but available in endPoints if needed
import { toastSuccess, toastError } from '../services/toastService';

// Delivery method checks based on "to" currency
const deliveryMethodRules = {
  'UGX': ['bank-transfer', 'cash', 'mobile-money'],
  'NGN': ['bank-transfer'],
  'XAF': ['bank-transfer', 'mobile-money'],
  'USD': ['bank-transfer', 'cash'],
  'USDT': ['bep20', 'erc20', 'trc20']
};

// Payment method checks based on "from" currency  
const paymentMethodRules = {
  'UGX': ['cash', 'mobile-money'],
  'NGN': ['bank-transfer'],
  'XAF': ['mobile-money'],
  'USD': ['cash'],
  'USDT': ['bep20', 'erc20', 'trc20']
};

const SwapContext = createContext();

const toNumericValue = (value) => {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : 0;
  }

  if (typeof value === 'string') {
    const cleaned = value.replace(/,/g, '').trim();
    if (cleaned === '') {
      return 0;
    }

    const parsed = Number.parseFloat(cleaned);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  if (value instanceof Number) {
    const coerced = Number(value);
    return Number.isFinite(coerced) ? coerced : 0;
  }

  return 0;
};

const roundToTwoDecimals = (value) => {
  const numeric = toNumericValue(value);
  return Math.round(numeric * 100) / 100;
};

const formatTwoDecimalString = (value) => roundToTwoDecimals(value).toFixed(2);

export function SwapProvider({ children }) {
  const [conversion, setConversion] = useState({
    amountSent: 1,
    currencyFrom: 'NGN',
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
    paymentMethodDetails: null,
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
  const adminRatesRef = useRef(adminRates);
  const [transactionHistory, setTransactionHistory] = useState([]);
  const calculationTimeoutRef = useRef(null);
  const lastConversionRequestRef = useRef(null);
  const adminRatesFetchInFlightRef = useRef(false);
  const [availableMethods, setAvailableMethods] = useState({
    deliveryMethods: [],
    paymentMethods: []
  });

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
      return adminRatesRef.current;
    }

    try {
      adminRatesFetchInFlightRef.current = true;
      const response = await exchangeRateService.getAdminRates();
      const ratesPayload = response?.data ?? [];
      const normalizedRates = extractRatesArray(ratesPayload);
      const sanitizedRates = Array.isArray(normalizedRates) ? normalizedRates : [];
      setAdminRates(sanitizedRates);
      adminRatesRef.current = sanitizedRates;
      return sanitizedRates;
    } catch (error) {
      console.error('Error fetching admin exchange rates:', error);
      setAdminRates([]);
      return [];
    } finally {
      adminRatesFetchInFlightRef.current = false;
    }
  }, []);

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

  // Function to update available methods based on currency pair
  const updateAvailableMethods = useCallback((fromCurrency, toCurrency) => {
    // Get delivery methods based on "to" currency
    const deliveryMethods = deliveryMethodRules[toCurrency] || [];
    // Get payment methods based on "from" currency
    const paymentMethods = paymentMethodRules[fromCurrency] || [];

    // Update available methods state
    setAvailableMethods(prev => ({
      ...prev,
      deliveryMethods,
      paymentMethods
    }));

    // Auto-select methods ONLY if current selection is invalid
    setConversion(prev => {
      const currentDeliveryMethod = prev.deliveryMethod;
      const currentPaymentMethod = prev.paymentMethod;

      const shouldAutoSelectDelivery = !currentDeliveryMethod || !deliveryMethods.includes(currentDeliveryMethod);
      const shouldAutoSelectPayment = !currentPaymentMethod || !paymentMethods.includes(currentPaymentMethod);

      return {
        ...prev,
        deliveryMethod: shouldAutoSelectDelivery ? deliveryMethods[0] || null : currentDeliveryMethod,
        paymentMethod: shouldAutoSelectPayment ? paymentMethods[0] || null : currentPaymentMethod
      };
    });
  }, []);

  // Get current exchange rate
  const fetchExchangeRate = useCallback(async (fromCurrency, toCurrency, amount = 1) => {
    try {
      setLoading(true);
      setRateError(null);

      const normalizeCurrency = (value) => (value?.toString?.().trim().toUpperCase()) || '';
      const normalizedFrom = normalizeCurrency(fromCurrency);
      const normalizedTo = normalizeCurrency(toCurrency);

      let availableAdminRates = adminRates;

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
            // If reverse pair exists, invert the rate and any low_rate if present
            const parsedReverseLow = parseFloat(
              reverseEntry?.low_rate ?? reverseEntry?.lowRate ?? reverseEntry?.low_rate_value ?? 0
            );
            const invertedLow = Number.isFinite(parsedReverseLow) && parsedReverseLow > 0 ? 1 / parsedReverseLow : undefined;

            adminRateEntry = {
              ...reverseEntry,
              rate: 1 / parsedReverseRate,
              low_rate: invertedLow,
              minimum_amount: reverseEntry?.minimum_amount ?? reverseEntry?.minimumAmount ?? reverseEntry?.min_amount ?? undefined
            };
            // Preserve `is_reversal` flag from the reverse entry where possible.
            adminRateEntry.is_reversal = reverseEntry?.is_reversal;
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

        const parsedLowRate = parseFloat(
          adminRateEntry?.low_rate ?? adminRateEntry?.lowRate ?? adminRateEntry?.low_rate_value ?? 0
        );

        const rawMinimum = adminRateEntry?.minimum_amount ?? adminRateEntry?.minimumAmount ?? adminRateEntry?.min_amount ?? 0;
        const minimumAmount = Number(parseFloat(rawMinimum) || 0);

        if (Number.isFinite(parsedAdminRate) && parsedAdminRate > 0) {
          const rawFees = parseFloat(adminRateEntry?.fees ?? adminRateEntry?.fee ?? 0);
          const fees = Number.isFinite(rawFees) && rawFees > 0 ? rawFees : 0;

          // If low rate exists and amount is below minimum, use low rate
          let chosenRate = parsedAdminRate;
          if (Number.isFinite(parsedLowRate) && parsedLowRate > 0 && minimumAmount > 0 && amount < minimumAmount) {
            chosenRate = parsedLowRate;
          }

          // If the admin rate is flagged as a reversal, then the stored rate is the
          // inverse of how we should compute received amounts (i.e., the API is
          // telling us "1 target = X source
          // -> to compute target from source, divide by the rate"). In that
          // case divide rather than multiply.
          const isReversal = Boolean(adminRateEntry?.is_reversal);
          const receivedAmount = isReversal ? amount / chosenRate : amount * chosenRate;

          return {
            rate: chosenRate,
            low_rate: Number.isFinite(parsedLowRate) && parsedLowRate > 0 ? parsedLowRate : null,
            minimum_amount: minimumAmount || null,
            receivedAmount,
            fees,
            rateId: adminRateEntry?.id ?? adminRateEntry?.uuid ?? `admin_${normalizedFrom}_${normalizedTo}`,
            expiresAt: adminRateEntry?.expires_at ?? adminRateEntry?.updated_at ?? adminRateEntry?.updatedAt ?? null,
            provider: adminRateEntry?.provider ?? 'admin-rates'
          };
        }
      }

      // If no admin rate found, try the public current rate API (do not call the
      // /convert/ endpoint — prefer the single-rate 'get' endpoint instead).
      try {
        // backend expects from_currency / to_currency parameter names
        const resp = await exchangeRateService.getCurrentRate({ from_currency: normalizedFrom, to_currency: normalizedTo, amount });
        const payload = resp?.data ?? resp;

        // If the API returns a list of rates (e.g., payload.rates or nested array),
        // prefer the first list entry instead of the top-level rate fields.
        const apiRatesList = extractRatesArray(payload?.rates ?? payload?.data ?? payload);
        const firstRateItem = Array.isArray(apiRatesList) && apiRatesList.length > 0 ? apiRatesList[0] : null;

        const parsedApiRate = parseFloat(
          // Prefer rate from first element in the list when available
          firstRateItem?.rate ??
          firstRateItem?.exchange_rate ??
          firstRateItem?.mid_rate ??
          payload?.rate ??
          payload?.exchange_rate ??
          payload?.mid_rate ??
          payload?.data?.rate ??
          payload?.data?.exchange_rate ??
          payload?.result?.rate ??
          0
        );

        const apiReceivedAmount =
          // prefer the first item if present
          firstRateItem?.received_amount ??
          firstRateItem?.converted_amount ??
          payload?.received_amount ??
          payload?.converted_amount ??
          payload?.data?.received_amount ??
          (Number.isFinite(parsedApiRate) ? amount * parsedApiRate : null);

        const apiFees = parseFloat(
          firstRateItem?.fees ??
          payload?.fees ??
          payload?.fee ??
          payload?.data?.fees ??
          0
        ) || 0;

        if (Number.isFinite(parsedApiRate) && parsedApiRate > 0) {
          return {
            rate: parsedApiRate,
            receivedAmount: apiReceivedAmount ?? amount * parsedApiRate,
            fees: apiFees,
            rateId: firstRateItem?.id ?? firstRateItem?.rate_id ?? payload?.id ?? payload?.rate_id ?? `api_${normalizedFrom}_${normalizedTo}`,
            expiresAt: firstRateItem?.expires_at ?? firstRateItem?.expiresAt ?? payload?.expires_at ?? payload?.expiresAt ?? null,
            provider: firstRateItem?.provider ?? payload?.provider ?? 'api'
          };
        }
      } catch (err) {
        // Non-fatal: fall through to fallback behaviour
        console.warn('Public convert API failed', err);
      }

      // Final fallback - no hardcoded mock rates
      const rate = 1;
      const fees = amount * 0.01;

      return {
        rate,
        receivedAmount: amount * rate,
        fees,
        rateId: `fallback_${Date.now()}`,
        expiresAt: new Date(Date.now() + 5 * 60000).toISOString(),
        provider: 'fallback'
      };

    } catch (error) {
      console.error('Error fetching exchange rate:', error);

      // Use simple fallback if API or admin rates fail
      const rate = 1;
      const fees = amount * 0.01;

      return {
        rate,
        receivedAmount: amount * rate,
        fees,
        rateId: `fallback_${Date.now()}`,
        expiresAt: new Date(Date.now() + 2 * 60000).toISOString(),
        provider: 'fallback'
      };
    } finally {
      setLoading(false);
    }
  }, [adminRates, getAdminRateForPair]);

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

    const normalizedAmount = roundToTwoDecimals(amount);

    if (!normalizedAmount || normalizedAmount <= 0 || !fromCurrency || !toCurrency) {
      setConversion(prev => ({
        ...prev,
        amountSent: normalizedAmount || 0,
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
        amountSent: normalizedAmount,
        currencyFrom: fromCurrency,
        currencyTo: toCurrency,
        amountReceived: normalizedAmount,
        rate: 1,
        fees: 0,
        totalAmount: normalizedAmount
      }));
      return;
    }

    try {
      setLoading(true);
      setRateError(null);

      // Update context with new currencies/amount
      setConversion(prev => ({
        ...prev,
        amountSent: normalizedAmount,
        currencyFrom: fromCurrency,
        currencyTo: toCurrency
      }));

      const rateData = await fetchExchangeRate(fromCurrency, toCurrency, normalizedAmount);

      if (!rateData || rateData.rate === 0) {
        throw new Error('No rate data available');
      }

      const normalizedFees = roundToTwoDecimals(rateData.fees);
      const normalizedTotalAmount = roundToTwoDecimals(rateData.receivedAmount);
      const finalReceivedAmount = roundToTwoDecimals(Math.max(0, rateData.receivedAmount - rateData.fees));

      setConversion(prev => ({
        ...prev,
        amountSent: normalizedAmount,
        currencyFrom: fromCurrency,
        currencyTo: toCurrency,
        amountReceived: finalReceivedAmount,
        rate: rateData.rate,
        low_rate: rateData.low_rate ?? null,
        minimum_amount: rateData.minimum_amount ?? null,
        fees: normalizedFees,
        totalAmount: normalizedTotalAmount,
        rateId: rateData.rateId,
        expiresAt: rateData.expiresAt,
        provider: rateData.provider

      }));

      updateAvailableMethods(fromCurrency, toCurrency);


    } catch (error) {
      console.error('Error in calculateConversion:', error);
      setRateError(error.message);

      setConversion(prev => ({
        ...prev,
        amountSent: normalizedAmount,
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

  const calculateReverseConversion = useCallback(async (receiveAmount, fromCurrency, toCurrency) => {
    if (calculationTimeoutRef.current) {
      clearTimeout(calculationTimeoutRef.current);
    }

    const normalizedReceiveAmount = roundToTwoDecimals(receiveAmount);

    if (!normalizedReceiveAmount || normalizedReceiveAmount <= 0 || !fromCurrency || !toCurrency) {
      setConversion(prev => ({
        ...prev,
        amountReceived: normalizedReceiveAmount || 0,
        currencyFrom: fromCurrency,
        currencyTo: toCurrency,
        amountSent: 0,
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
        amountSent: normalizedReceiveAmount,
        currencyFrom: fromCurrency,
        currencyTo: toCurrency,
        amountReceived: normalizedReceiveAmount,
        rate: 1,
        fees: 0,
        totalAmount: normalizedReceiveAmount
      }));
      return;
    }

    try {
      setLoading(true);
      setRateError(null);

      // Get the rate for the reverse pair (toCurrency → fromCurrency)
      const rateData = await fetchExchangeRate(toCurrency, fromCurrency, normalizedReceiveAmount);

      if (!rateData || rateData.rate === 0) {
        throw new Error('No rate data available for reverse conversion');
      }

      // Calculate send amount: sendAmount = receiveAmount / rate
      const sendAmount = normalizedReceiveAmount / rateData.rate;
      const normalizedSendAmount = roundToTwoDecimals(sendAmount);
      const normalizedFees = roundToTwoDecimals(rateData.fees);

      // For reverse calculation, fees are applied to the send amount
      const finalSendAmount = roundToTwoDecimals(Math.max(0, normalizedSendAmount + normalizedFees));

      setConversion(prev => ({
        ...prev,
        amountSent: finalSendAmount,
        amountReceived: normalizedReceiveAmount,
        currencyFrom: fromCurrency,
        currencyTo: toCurrency,
        rate: rateData.rate,
        low_rate: rateData.low_rate ?? null,
        minimum_amount: rateData.minimum_amount ?? null,
        fees: normalizedFees,
        totalAmount: normalizedSendAmount,
        rateId: rateData.rateId,
        expiresAt: rateData.expiresAt,
        provider: rateData.provider
      }));

      updateAvailableMethods(fromCurrency, toCurrency);

    } catch (error) {
      console.error('Error in calculateReverseConversion:', error);
      setRateError(error.message);

      setConversion(prev => ({
        ...prev,
        amountSent: 0,
        amountReceived: normalizedReceiveAmount,
        currencyFrom: fromCurrency,
        currencyTo: toCurrency,
        rate: 0,
        fees: 0,
        totalAmount: 0
      }));
    } finally {
      setLoading(false);
    }
  }, [fetchExchangeRate, updateAvailableMethods]);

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
    const normalizedAmount = roundToTwoDecimals(amount);
    const args = {
      amount: normalizedAmount,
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


  const calculateReverseConversionDebounced = useCallback((receiveAmount, fromCurrency, toCurrency, options) => {
    const normalizeOptions = (input) => {
      const defaults = { delay: 800, immediate: false, skipIfSame: false, force: false };
      if (typeof input === 'number') return { ...defaults, delay: input };
      if (typeof input === 'object' && input !== null) return { ...defaults, ...input };
      return defaults;
    };

    const config = normalizeOptions(options);
    const normalizedAmount = roundToTwoDecimals(receiveAmount);
    const args = {
      amount: normalizedAmount,
      fromCurrency,
      toCurrency
    };

    const lastArgs = lastConversionRequestRef.current;
    const isSameRequest = lastArgs &&
      lastArgs.amount === args.amount &&
      lastArgs.fromCurrency === args.fromCurrency &&
      lastArgs.toCurrency === args.toCurrency;

    if (config.skipIfSame && isSameRequest && !config.force) {
      return;
    }

    lastConversionRequestRef.current = args;

    if (config.immediate || config.delay <= 0) {
      cancelPendingCalculation();
      calculateReverseConversion(args.amount, args.fromCurrency, args.toCurrency);
      return;
    }

    cancelPendingCalculation();
    calculationTimeoutRef.current = setTimeout(() => {
      calculateReverseConversion(args.amount, args.fromCurrency, args.toCurrency);
      calculationTimeoutRef.current = null;
    }, config.delay);
  }, [calculateReverseConversion, cancelPendingCalculation]);

  useEffect(() => {
    return () => {
      cancelPendingCalculation();
    };
  }, [cancelPendingCalculation]);

  // Fetch admin rates every 20 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      fetchAdminRates();
    }, 200000); // 20 seconds

    return () => clearInterval(interval);
  }, [fetchAdminRates]);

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
    if (!updates || typeof updates !== 'object') {
      return;
    }

    setConversion(prev => {
      const pending = { ...updates };

      if (Object.prototype.hasOwnProperty.call(pending, 'amountSent') && pending.amountSent !== undefined && pending.amountSent !== null) {
        pending.amountSent = roundToTwoDecimals(pending.amountSent);
      }

      if (Object.prototype.hasOwnProperty.call(pending, 'amountReceived') && pending.amountReceived !== undefined && pending.amountReceived !== null) {
        pending.amountReceived = roundToTwoDecimals(pending.amountReceived);
      }

      if (Object.prototype.hasOwnProperty.call(pending, 'totalAmount') && pending.totalAmount !== undefined && pending.totalAmount !== null) {
        pending.totalAmount = roundToTwoDecimals(pending.totalAmount);
      }

      if (Object.prototype.hasOwnProperty.call(pending, 'fees') && pending.fees !== undefined && pending.fees !== null) {
        pending.fees = roundToTwoDecimals(pending.fees);
      }

      return {
        ...prev,
        ...pending
      };
    });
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
      amountSent: roundToTwoDecimals(amount)
    }));
  }, []);

  const setSendCurrency = useCallback((currency) => {
    setConversion(prev => {
      const newState = { ...prev, currencyFrom: currency };
      return newState;
    });
    // Update available methods when send currency changes
    updateAvailableMethods(currency, conversion.currencyTo);
  }, [conversion.currencyTo, updateAvailableMethods]);

  const setReceiveCurrency = useCallback((currency) => {
    setConversion(prev => {
      const newState = { ...prev, currencyTo: currency };
      return newState;
    });
    // Update available methods when receive currency changes (this is key!)
    updateAvailableMethods(conversion.currencyFrom, currency);
  }, [conversion.currencyFrom, updateAvailableMethods]);

  // Create a new swap transaction
  const createSwap = useCallback(async (transactionPin) => {
    try {
      setLoading(true);
      setRateError(null);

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
      const normalizedAmountSent = roundToTwoDecimals(conversion.amountSent);
      const normalizedAmountReceived = roundToTwoDecimals(conversion.amountReceived);
      const normalizedTotalAmount = roundToTwoDecimals(conversion.totalAmount);
      const normalizedFees = roundToTwoDecimals(conversion.fees);

      const amountSentString = formatTwoDecimalString(normalizedAmountSent);
      const amountReceivedString = formatTwoDecimalString(normalizedAmountReceived);
      const pinData = {
        pin: transactionPin,
        transactionType: 'swap',
        amount: amountSentString,
        currencyFrom: conversion.currencyFrom,
        currencyTo: conversion.currencyTo
      };

      await api.post('/verify-pin', pinData);

      const toStringSafe = (value) => {
        if (value === null || value === undefined) {
          return '';
        }
        return typeof value === 'string' ? value : String(value);
      };

      // Format exchange rate with exactly 4 decimal places for transmission
      const formatRateToFour = (value) => {
        const numeric = toNumericValue(value);
        if (!Number.isFinite(numeric)) return '0.0000';
        return numeric.toFixed(4);
      };

      const transactionData = {
        delivery_method: conversion.deliveryMethod,
        delivery_details: conversion.deliveryDetails,
        payment_method: conversion.paymentMethod,
        rate_id: conversion.rateId,
        fees: normalizedFees,
        total_amount: normalizedTotalAmount,
        provider: conversion.provider,
        amount_sent: normalizedAmountSent,
        amount_received: normalizedAmountReceived,
      };

      const metadata = {
        payment_proof_name: conversion.paymentProofName,
        transaction_pin: transactionPin,
        transactionData: transactionData,
        payment_method: conversion.paymentMethod,
        payment_method_details: conversion.paymentMethodDetails,
      };

      const methodCandidates = [
        conversion.paymentMethod,
        conversion.deliveryDetails?.type,
        conversion.deliveryMethod,
      ];

      const rawTransactionType = methodCandidates
        .map((candidate) => candidate?.toString?.().trim())
        .find((candidate) => candidate);

      const transactionTypeMap = {
        'bank-transfer': 'BANK_TRANSFER',
        'mobile-money': 'MOBILE_MONEY',
        cash: 'CASH',
      };

      const transactionType = transactionTypeMap[rawTransactionType?.toLowerCase?.()] ||
        (rawTransactionType
          ? rawTransactionType.replace(/[^a-z0-9]+/gi, '_').toUpperCase()
          : 'SWAP');

      const notesCandidates = [
        conversion.deliveryDetails?.narration,
        conversion.deliveryDetails?.additionalInfo,
        conversion.deliveryDetails?.additionalInstructions,
        conversion.deliveryDetails?.notes,
      ];

      const resolvedNotes = notesCandidates
        .map((value) => (typeof value === 'string' ? value.trim() : ''))
        .find((value) => value.length > 0) || '';

      const basePayload = {
        transaction_type: transactionType,
        amount_sent: amountSentString,
        currency_from: conversion.currencyFrom,
        amount_received: amountReceivedString,
        currency_to: conversion.currencyTo,
        // exchange rate should be sent as a 4-decimal string for consistency
        exchange_rate: toStringSafe(formatRateToFour(conversion.rate)),
        transaction_data: JSON.stringify(transactionData),
        metadata: JSON.stringify(metadata),
        notes: resolvedNotes,
      };

      let payloadToSend = basePayload;

      const hasPaymentProof = (
        typeof File !== 'undefined' && conversion.paymentProof instanceof File
      ) || (
          typeof Blob !== 'undefined' && conversion.paymentProof instanceof Blob
        );

      if (hasPaymentProof) {
        const formData = new FormData();
        Object.entries(basePayload).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            formData.append(key, value);
          }
        });
        formData.append('payment_proof', conversion.paymentProof);
        payloadToSend = formData;
      }

      const response = await api.post('/transactions/create/', payloadToSend);
      const responseData = response?.data?.data ?? response?.data ?? response;

      const transactionId = responseData?.id
        || responseData?.transaction_id
        || responseData?.transaction?.id
        || `swap_${Date.now()}`;

      const transactionStatus = responseData?.status
        || responseData?.transaction_status
        || responseData?.transaction?.status
        || 'pending';

      setConversion(prev => ({
        ...prev,
        transactionId,
        transactionStatus,
        createdAt: responseData?.created_at ?? new Date().toISOString()
      }));

      if (responseData) {
        setTransactionHistory(prev => [responseData, ...prev]);
      }

      toastSuccess('Transaction submitted successfully.');

      return responseData;

    } catch (error) {
      // Handle PIN verification errors specifically
      if (error.response?.status === 401 || error.response?.status === 400) {
        setRateError('Invalid transaction.');
        toastError('Invalid transaction.');
        // window.location.href = "/dashboard";
      } else {
        const message = error.response?.data?.detail
          || error.response?.data?.message
          || error.message
          || 'Failed to create swap';
        setRateError(message);
        // toastError(message);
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

    if (conversion.amountSent < 2) {
      errors.push('Minimum send amount is 2');
    }

    if (!conversion.rate || conversion.rate <= 0) {
      errors.push('Invalid exchange rate');
    }

    if (!conversion.deliveryMethod) {
      errors.push('Delivery method not selected');
    }

    // ADD VALIDATION FOR DIFFERENT DELIVERY METHODS
    // Only require full bank validation for Nigerian (NGN) bank transfers.
    // Other bank-transfer delivery methods (UGX, XAF, etc.) do not require
    // the account name / account number to be pre-validated in-app. In those
    // cases we allow empty deliveryDetails and the swap can proceed.
    if (conversion.deliveryMethod === 'bank-transfer') {
      const toCurrency = (conversion.currencyTo || '').toString().trim().toUpperCase();

      if (toCurrency === 'NGN') {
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
      // For other currencies we intentionally do not validate bank details and
      // allow the form to submit with empty bank inputs per business rule.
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
      amountSent: 1000,
      currencyFrom: 'NGN',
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
      paymentMethodDetails: null,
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
    availableMethods,

    // Conversion Actions
    calculateConversion,
    calculateConversionDebounced,
    calculateReverseConversion,
    calculateReverseConversionDebounced,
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