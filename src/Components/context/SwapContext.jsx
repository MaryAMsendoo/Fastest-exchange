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
  SET_PAYMENT_PROOF: 'SET_PAYMENT_PROOF',
  SET_TRANSACTION: 'SET_TRANSACTION',
  RESET_SWAP: 'RESET_SWAP',
  UPDATE_TRANSACTION_STATUS: 'UPDATE_TRANSACTION_STATUS'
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
  paymentProof: null,
  transaction: null,
  transactionStatus: null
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

  // Validation function - ADD THIS
  const validateSwapData = useCallback(() => {
    return (
      state.conversion?.amountSent > 0 &&
      state.conversion?.currencyFrom &&
      state.conversion?.currencyTo &&
      state.beneficiaryDetails?.bank &&
      state.beneficiaryDetails?.accountNumber &&
      state.beneficiaryDetails?.accountName
    );
  }, [state.conversion, state.beneficiaryDetails]);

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

  const setDeliveryMethod = (method) => 
    dispatch({ type: SWAP_ACTIONS.SET_DELIVERY_METHOD, payload: method });

  const setBeneficiaryDetails = (details) => 
    dispatch({ type: SWAP_ACTIONS.SET_BENEFICIARY_DETAILS, payload: details });

  const setPaymentProof = (proof) => 
    dispatch({ type: SWAP_ACTIONS.SET_PAYMENT_PROOF, payload: proof });

  const createSwap = useCallback(async (pin) => {
    try {
      setLoading(true);
      
      // Validate data before creating swap - ADD THIS VALIDATION
      if (!validateSwapData()) {
        const errorMessage = "Incomplete swap data. Please complete all required fields.";
        setError(errorMessage);
        toast.error(errorMessage);
        throw new Error(errorMessage);
      }
      
      const swapData = {
        currency_from: state.conversion.currencyFrom,
        currency_to: state.conversion.currencyTo,
        amount_sent: state.conversion.amountSent,
        exchange_rate: state.conversion.rate,
        receiver_account_name: state.beneficiaryDetails.accountName,
        receiver_account_number: state.beneficiaryDetails.accountNumber,
        receiver_bank: state.beneficiaryDetails.bank,
        payment_method: state.deliveryMethod,
        verification_mode: 'manual',
        transaction_pin: pin,
        narration: state.beneficiaryDetails.narration || '' // Include narration if available
      };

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
      
      if (error.response?.status !== 400) { // Don't show toast for validation errors (they're handled elsewhere)
        toast.error(`Swap failed: ${errorMessage}`);
      }
      
      throw error;
    } finally {
      setLoading(false);
    }
  }, [state.conversion, state.beneficiaryDetails, state.deliveryMethod, validateSwapData]);

  const resetSwap = () => 
    dispatch({ type: SWAP_ACTIONS.RESET_SWAP });

  // Add this function to clear specific errors
  const clearError = useCallback(() => {
    dispatch({ type: SWAP_ACTIONS.SET_ERROR, payload: null });
  }, []);

  const value = {
    ...state,
    getExchangeRate,
    calculateConversion,
    setDeliveryMethod,
    setBeneficiaryDetails,
    setPaymentProof,
    createSwap,
    resetSwap,
    setLoading,
    setError,
    clearError,
    validateSwapData // ADD THIS to the exported value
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