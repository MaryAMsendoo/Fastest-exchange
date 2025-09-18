// src/contexts/SwapContext.js
import React, { createContext, useContext, useReducer, useCallback } from 'react';
import { swapService } from '../../services/swapService';
import { exchangeRateService } from '../../services/exchangeRateService';
import { toast } from 'react-toastify';

// Action types
const SWAP_ACTIONS = {
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  SET_EXCHANGE_RATE: 'SET_EXCHANGE_RATE',
  SET_CONVERSION: 'SET_CONVERSION',
  SET_DELIVERY_METHOD: 'SET_DELIVERY_METHOD',
  SET_BENEFICIARY_DETAILS: 'SET_BENEFICIARY_DETAILS',
  SET_MOBILE_MONEY_DETAILS: 'SET_MOBILE_MONEY_DETAILS',
  SET_CASH_DETAILS: 'SET_CASH_DETAILS',
  SET_PAYMENT_PROOF: 'SET_PAYMENT_PROOF',
  SET_TRANSACTION: 'SET_TRANSACTION',
  RESET_SWAP: 'RESET_SWAP',
};

// Initial state
const initialState = {
  loading: false,
  error: null,
  exchangeRate: null,
  conversion: {
    amountSent: 0,
    currencyFrom: 'USD',
    amountReceived: 0,
    currencyTo: 'UGX',
    fees: 0.5,
    rate: null
  },
  deliveryMethod: null,
  beneficiaryDetails: null,
  mobileMoneyDetails: null,
  cashDetails: null,
  paymentProof: null,
  transaction: null,
};

// Reducer
function swapReducer(state, action) {
  switch (action.type) {
    case SWAP_ACTIONS.SET_LOADING:
      return { ...state, loading: action.payload };

    case SWAP_ACTIONS.SET_ERROR:
      return { ...state, error: action.payload, loading: false };

    case SWAP_ACTIONS.SET_EXCHANGE_RATE:
      return { ...state, exchangeRate: action.payload };

    case SWAP_ACTIONS.SET_CONVERSION:
      return { ...state, conversion: { ...state.conversion, ...action.payload } };

    case SWAP_ACTIONS.SET_DELIVERY_METHOD:
      return { ...state, deliveryMethod: action.payload };

    case SWAP_ACTIONS.SET_BENEFICIARY_DETAILS:
      return { ...state, beneficiaryDetails: action.payload };

    case SWAP_ACTIONS.SET_MOBILE_MONEY_DETAILS:
      return { ...state, mobileMoneyDetails: action.payload };

    case SWAP_ACTIONS.SET_CASH_DETAILS:
      return { ...state, cashDetails: action.payload };

    case SWAP_ACTIONS.SET_PAYMENT_PROOF:
      return { ...state, paymentProof: action.payload };

    case SWAP_ACTIONS.SET_TRANSACTION:
      return {
        ...state,
        transaction: action.payload,
        loading: false
      };

    case SWAP_ACTIONS.UPDATE_TRANSACTION_STATUS:
      return {
        ...state,
        transaction: state.transaction ? { ...state.transaction, status: action.payload } : null
      };

    case SWAP_ACTIONS.RESET_SWAP:
      return { ...initialState };

    default:
      return state;
  }
}

// Create context
const SwapContext = createContext();

// Provider component
export const SwapProvider = ({ children }) => {
  const [state, dispatch] = useReducer(swapReducer, initialState);

  // Action creators
  const setLoading = (loading) =>
    dispatch({ type: SWAP_ACTIONS.SET_LOADING, payload: loading });

  const setError = (error) =>
    dispatch({ type: SWAP_ACTIONS.SET_ERROR, payload: error });

  // Validation function for all delivery methods
  const validateSwapData = useCallback(() => {
    console.log('Validating swap data:', {
      conversion: state.conversion,
      deliveryMethod: state.deliveryMethod,
      beneficiaryDetails: state.beneficiaryDetails,
      mobileMoneyDetails: state.mobileMoneyDetails,
      cashDetails: state.cashDetails
    });

    if (!state.conversion?.amountSent || state.conversion.amountSent <= 0 || !state.conversion?.currencyFrom || !state.conversion?.currencyTo) {
      console.log('Basic conversion validation failed');
      return false;
    }

    // Check delivery method specific data
    switch (state.deliveryMethod) {
      case 'bank_transfer':
        const bankValid = (
          state.beneficiaryDetails?.bank &&
          state.beneficiaryDetails?.accountNumber &&
          state.beneficiaryDetails?.accountName
        );
        console.log('Bank transfer validation:', bankValid, state.beneficiaryDetails);
        return bankValid;

      case 'mobile_money':
        const mobileValid = (
          state.mobileMoneyDetails?.network &&
          state.mobileMoneyDetails?.number &&
          state.mobileMoneyDetails?.name
        );
        console.log('Mobile money validation:', mobileValid, state.mobileMoneyDetails);
        return mobileValid;

      case 'cash':
        const cashValid = (
          state.cashDetails?.pickupLocation &&
          state.cashDetails?.receiverName &&
          state.cashDetails?.receiverPhone
        );
        console.log('Cash validation:', cashValid, state.cashDetails);
        return cashValid;

      default:
        console.log('No delivery method selected');
        return false;
    }
  }, [state.conversion, state.beneficiaryDetails, state.mobileMoneyDetails, state.cashDetails, state.deliveryMethod]);

  const getExchangeRate = useCallback(async (fromCurrency, toCurrency, amount = 1) => {
    try {
      setLoading(true);
      const response = await exchangeRateService.getCurrentRate({
        from_currency: fromCurrency,
        to_currency: toCurrency,
        amount: amount
      });

      dispatch({
        type: SWAP_ACTIONS.SET_EXCHANGE_RATE,
        payload: response.data
      });

      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.response?.data?.detail || error.message;
      setError(errorMessage);
      toast.error(`Failed to get exchange rate: ${errorMessage}`);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const calculateConversion = useCallback(async (amount, fromCurrency, toCurrency) => {
    try {
      setLoading(true);
      const response = await exchangeRateService.convertCurrency({
        amount: amount,
        from_currency: fromCurrency,
        to_currency: toCurrency
      });

      const conversionData = {
        amountSent: amount,
        currencyFrom: fromCurrency,
        amountReceived: response.data.amount_received,
        currencyTo: toCurrency,
        rate: response.data.rate,
        fees: response.data.fees || 0.5
      };

      dispatch({
        type: SWAP_ACTIONS.SET_CONVERSION,
        payload: conversionData
      });

      return conversionData;
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.response?.data?.detail || error.message;
      setError(errorMessage);
      toast.error(`Conversion failed: ${errorMessage}`);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  // Key changes to SwapContext - replace these functions in your context

const setDeliveryMethod = useCallback((method) => 
  dispatch({ type: SWAP_ACTIONS.SET_DELIVERY_METHOD, payload: method }), []);

const setBeneficiaryDetails = useCallback((details) => 
  dispatch({ type: SWAP_ACTIONS.SET_BENEFICIARY_DETAILS, payload: details }), []);

const setMobileMoneyDetails = useCallback((details) => 
  dispatch({ type: SWAP_ACTIONS.SET_MOBILE_MONEY_DETAILS, payload: details }), []);

const setCashDetails = useCallback((details) => 
  dispatch({ type: SWAP_ACTIONS.SET_CASH_DETAILS, payload: details }), []);

const setPaymentProof = useCallback((proof) => 
  dispatch({ type: SWAP_ACTIONS.SET_PAYMENT_PROOF, payload: proof }), []);


  const createSwap = useCallback(async (pin) => {
    try {
      setLoading(true);

      // Validate data before creating swap
      if (!validateSwapData()) {
        const errorMessage = "Incomplete swap data. Please complete all required fields.";
        setError(errorMessage);
        toast.error(errorMessage);
        throw new Error(errorMessage);
      }

      let swapData = {
        currency_from: state.conversion.currencyFrom,
        currency_to: state.conversion.currencyTo,
        amount_sent: state.conversion.amountSent,
        exchange_rate: state.conversion.rate,
        payment_method: state.deliveryMethod,
        verification_mode: 'manual',
        transaction_pin: pin,
      };

      // Add delivery method specific data
      switch (state.deliveryMethod) {
        case 'bank_transfer':
          swapData = {
            ...swapData,
            receiver_account_name: state.beneficiaryDetails.accountName,
            receiver_account_number: state.beneficiaryDetails.accountNumber,
            receiver_bank: state.beneficiaryDetails.bank,
            narration: state.beneficiaryDetails.narration || ''
          };
          break;

        case 'mobile_money':
          swapData = {
            ...swapData,
            receiver_account_name: state.mobileMoneyDetails.name,
            receiver_account_number: state.mobileMoneyDetails.number,
            receiver_network: state.mobileMoneyDetails.network,
            narration: state.mobileMoneyDetails.narration || ''
          };
          break;

        case 'cash':
          swapData = {
            ...swapData,
            receiver_account_name: state.cashDetails.receiverName,
            receiver_phone: state.cashDetails.receiverPhone,
            pickup_location: state.cashDetails.pickupLocation,
            additional_instructions: state.cashDetails.additionalInstructions || ''
          };
          break;

        default:
          throw new Error('Invalid delivery method');
      }

      const response = await swapService.createSwap(swapData);

      dispatch({
        type: SWAP_ACTIONS.SET_TRANSACTION,
        payload: response.data
      });

      toast.success('Swap transaction created successfully!');
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.detail ||
        error.response?.data?.message ||
        error.message;
      setError(errorMessage);

      if (error.response?.status !== 400) {
        toast.error(`Swap failed: ${errorMessage}`);
      }

      throw error;
    } finally {
      setLoading(false);
    }
  }, [state.conversion, state.beneficiaryDetails, state.mobileMoneyDetails, state.cashDetails, state.deliveryMethod, validateSwapData]);

  const resetSwap = () =>
    dispatch({ type: SWAP_ACTIONS.RESET_SWAP });

  const clearError = useCallback(() => {
    dispatch({ type: SWAP_ACTIONS.SET_ERROR, payload: null });
  }, []);

  // Helper function to get current delivery details
  const getDeliveryDetails = useCallback(() => {
    switch (state.deliveryMethod) {
      case 'bank_transfer':
        return state.beneficiaryDetails;
      case 'mobile_money':
        return state.mobileMoneyDetails;
      case 'cash':
        return state.cashDetails;
      default:
        return null;
    }
  }, [state.deliveryMethod, state.beneficiaryDetails, state.mobileMoneyDetails, state.cashDetails]);

  const value = {
    ...state,
    getExchangeRate,
    calculateConversion,
    setDeliveryMethod,
    setBeneficiaryDetails,
    setMobileMoneyDetails,
    setCashDetails,
    setPaymentProof,
    createSwap,
    resetSwap,
    setLoading,
    setError,
    clearError,
    validateSwapData,
    getDeliveryDetails
  };

  return (
    <SwapContext.Provider value={value}>
      {children}
    </SwapContext.Provider>
  );
};

// Custom hook
export const useSwap = () => {
  const context = useContext(SwapContext);
  if (!context) {
    throw new Error('useSwap must be used within a SwapProvider');
  }
  return context;
};