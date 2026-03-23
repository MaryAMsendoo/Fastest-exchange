// src/components/TransferDetailsCard.js
import React, {
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback,
} from "react";
import { useNavigate } from "react-router-dom";
import Button from "../atoms/Button";
import ArrowUp from "../atoms/ArrowUp";
import swapSymbol from "../../assets/svg/swap.svg";
import { useSwap } from "../../context/SwapContext";
import { useKyc } from "../../context/KycContext";
import { currencyIcons } from "../../utils/currencyIcons";
import { convertWithBridge } from "../utils/convertWithBridge";
import { debounce } from "lodash";
import { Lock } from "lucide-react";

const CURRENCY_NAMES = {
  USD: "United States Dollar",
  UGX: "Ugandan Shilling",
  NGN: "Nigerian Naira",
  XAF: "Central African CFA Franc",
  BTC: "Bitcoin",
  USDC: "USD Coin",
};

const getCurrencyMeta = (code) => {
  if (!code) {
    return {
      code: "",
      name: "Unknown Currency",
      icon: null,
    };
  }

  const trimmed = code.toString().trim();
  const upper = trimmed.toUpperCase();
  const icon = currencyIcons[upper] || null;

  return {
    code: upper,
    name: CURRENCY_NAMES[upper] || upper,
    icon,
  };
};

function CurrencySelector({
  currency,
  onCurrencyChange,
  disabled = false,
  excludeCurrency = null,
  options = [],
  placement = "bottom",
  isOpen = false,
  onToggle = () => { },
}) {
  const currentMeta = getCurrencyMeta(currency);

  const availableCurrencies = useMemo(() => {
    const normalizedExclude = excludeCurrency
      ?.toString?.()
      .trim()
      .toUpperCase();
    const sourceCodes = options.length > 0 ? options : ["USD", "UGX", "NGN"];
    const uniqueCodes = Array.from(
      new Set(
        sourceCodes
          .map((item) => item?.toString?.().trim().toUpperCase())
          .filter(Boolean)
      )
    );
    return uniqueCodes
      .filter((code) => code !== normalizedExclude)
      .map((code) => getCurrencyMeta(code));
  }, [options, excludeCurrency]);

  const renderCurrencyIcon = (meta) => {
    const iconSizing = "w-6 h-6 max-md:w-10 max-md:h-10";

    if (meta.icon) {
      return (
        <img
          src={meta.icon}
          alt={`${meta.code} icon`}
          className={`${iconSizing} rounded-full object-cover`}
          loading="lazy"
        />
      );
    }

    return (
      <div className={`${iconSizing} rounded-full bg-gray-200 flex items-center justify-center text-xs max-md:text-sm font-semibold text-gray-600`}>
        {meta.code.slice(0, 1) || "?"}
      </div>
    );
  };

  const handleCurrencySelect = (currencyCode) => {
    onCurrencyChange(currencyCode);
    onToggle(false);
  };

  if (disabled) {
    return (
      <div className="flex items-center gap-2 bg-gray-100 border border-gray-200 rounded-full px-6 py-2 opacity-70 max-md:w-full max-md:justify-between max-md:gap-3 max-md:px-4 max-md:py-2.5">
        <span className="text-lg">{renderCurrencyIcon(currentMeta)}</span>
        <span className="text-[1rem] font-medium text-gray-700 max-md:text-base">
          {currentMeta.code || currency}
        </span>
        <Lock className="w-4 h-4 text-gray-400" />
      </div>
    );
  }

  return (
    <div className="relative max-md:w-full">
      <button
        type="button"
        onClick={() => onToggle(!isOpen)}
        className="currency-selector-trigger flex items-center gap-2 bg-white border border-gray-200 rounded-full px-6 py-3 text-[1.3rem] font-[600] text-[#555D68] hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:ring-offset-1 transition-all duration-200 ease-in-out hover:scale-105 hover:shadow-sm max-md:w-full max-md:justify-between max-md:px-4 max-md:py-2.5 max-md:text-base max-md:gap-3"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span className="text-lg">{renderCurrencyIcon(currentMeta)}</span>
        <span className="">{currentMeta.code || currency}</span>
        <svg
          className={`w-4 h-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {isOpen && (
        <div
          className={`currency-selector-menu absolute right-0 w-64 max-h-64 overflow-y-auto bg-white border border-gray-200 rounded-md shadow-lg z-10 ${placement === "top"
            ? "bottom-full mb-2 origin-bottom-right"
            : "top-full mt-2 origin-top-right"
            }`}
          role="listbox"
          tabIndex={-1}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.stopPropagation();
              onToggle(false);
            }
          }}
        >
          {availableCurrencies.map((meta) => (
            <button
              type="button"
              key={meta.code}
              onClick={() => handleCurrencySelect(meta.code)}
              className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 focus:bg-gray-100 focus:outline-none first:rounded-t-md last:rounded-b-md"
              role="option"
            >
              <span className="text-lg">{renderCurrencyIcon(meta)}</span>
              <span className="font-medium">{meta.code}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function TransferDetailsCard({
  onContinue = () => { },
  className = "",
}) {
  const {
    conversion,
    calculateConversionDebounced,
    calculateReverseConversionDebounced,
    loading,
    rateError,
    refreshRate,
    clearError,
    initialize,
    updateConversion,
    adminRates,
    availablePairs,
  } = useSwap();

  const { checkAndProceed } = useKyc();

  const navigate = useNavigate();

  // Use conversion data directly from context
  const sendAmount = conversion.amountSent;
  const sendCurrency = conversion.currencyFrom;
  const receiveCurrency = conversion.currencyTo;
  const [inputValue, setInputValue] = useState("");
  const [receiveInputValue, setReceiveInputValue] = useState("");
  const [openDropdown, setOpenDropdown] = useState(null);
  const [activeInput, setActiveInput] = useState("send");
  const [initError, setInitError] = useState(null);
  const initialQuoteRequested = useRef(false);
  const amountInputRef = useRef(null);
  const dropdownContainerRef = useRef(null);
  const [convertedAmount, setConvertedAmount] = useState("");
  const [bridgeCurrency, setBridgeCurrency] = useState(null);
  const [path, setPath] = useState([]);
  const [rateUsed, setRateUsed] = useState(null);
  const [isValidAmount, setIsValidAmount] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);


  // Local preview of conversion (uses admin rates / available pairs to compute
  // a bridged conversion for display). This intentionally does not mutate the
  // shared `conversion` context — that should still be handled by the
  // SwapContext `calculateConversionDebounced` function. We create a debounced
  // wrapper so that expensive calculations are throttled while the user types.
  const calculateBridgePreview = useCallback(
    (value, fromCurrency, toCurrency) => {
      setIsConverting(true);

      setTimeout(() => {
        setIsConverting(false);

        const result = convertWithBridge({
          amount: value,
          from: fromCurrency,
          to: toCurrency,
          adminRates,
          availablePairs,
        });

        if (!result) {
          setConvertedAmount("");
          setIsValidAmount(false);
          setBridgeCurrency(null);
          setPath([]);
          setRateUsed(null);
          return;
        }

        setConvertedAmount(result.finalAmount.toFixed(2));
        setIsValidAmount(true);
        setBridgeCurrency(result.bridge);
        setPath(result.path);
        setRateUsed(result.rateUsed);
      }, 350);
    },
    [adminRates, availablePairs]
  );

  // Debounce the preview so typing doesn't cause a flood of calculations.
  const calculateBridgePreviewDebounced = useMemo(
    () => debounce(calculateBridgePreview, 300),
    [calculateBridgePreview]
  );

  // Initialize ref with all required properties
  const lastSyncedValuesRef = useRef({
    amount: sendAmount,
    from: sendCurrency,
    to: receiveCurrency,
  });

  const currencyOptions = useMemo(() => {
    const codes = new Set(["USD", "UGX", "NGN"]);

    const addCode = (value) => {
      if (!value) return;
      const normalized = value.toString().trim().toUpperCase();
      if (normalized) {
        codes.add(normalized);
      }
    };

    adminRates?.forEach?.((rate) => {
      addCode(rate?.currency_from);
      addCode(rate?.currency_to);
    });

    availablePairs?.forEach?.((pair) => {
      addCode(pair?.currency_from);
      addCode(pair?.currency_to);
    });

    addCode(sendCurrency);
    addCode(receiveCurrency);

    return Array.from(codes).sort();
  }, [adminRates, availablePairs, sendCurrency, receiveCurrency]);

  const normalizeAmount = useCallback((value) => {
    if (value === null || value === undefined || value === "") {
      return 0;
    }

    if (typeof value === "number" && Number.isFinite(value)) {
      return Math.round(value * 100) / 100;
    }

    const cleanedValue = value.toString().replace(/,/g, "").trim();
    if (cleanedValue === "") {
      return 0;
    }

    const parsed = Number.parseFloat(cleanedValue);
    if (!Number.isFinite(parsed)) {
      return 0;
    }

    return Math.round(parsed * 100) / 100;
  }, []);

  const formatInputValue = useCallback(
    (value) => {
      if (value === null || value === undefined || value === "") {
        return "";
      }

      const normalized = normalizeAmount(value);
      const [integerPart, decimalPart] = normalized.toFixed(2).split(".");
      const formattedInteger = integerPart.replace(
        /\B(?=(\d{3})+(?!\d))/g,
        ","
      );
      return `${formattedInteger}.${decimalPart}`;
    },
    [normalizeAmount]
  );

  const handleDropdownToggle = (dropdownId, shouldOpen) => {
    setOpenDropdown((current) => {
      if (shouldOpen) {
        return dropdownId;
      }
      return current === dropdownId ? null : current;
    });
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownContainerRef.current &&
        !dropdownContainerRef.current.contains(event.target)
      ) {
        setOpenDropdown(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Add cleanup for debounced calls
  useEffect(() => {
    return () => {
      if (calculateBridgePreviewDebounced?.cancel) {
        calculateBridgePreviewDebounced.cancel();
      }
    };
  }, [calculateBridgePreviewDebounced]);

  // Show initialization errors to users
  useEffect(() => {
    const init = async () => {
      try {
        setInitError(null);
        setIsInitializing(true);
        await initialize();
      } catch (error) {
        console.error("Initialization error:", error);
        setInitError("Failed to initialize. Please refresh the page.");
      } finally {
        setIsInitializing(false);
      }
    };
    init();
  }, [initialize]);

  // Simplified initial quote with empty dependency array since it should only run once
  useEffect(() => {
    if (initialQuoteRequested.current) return;
    initialQuoteRequested.current = true;

    // Use 2 as default instead of 1 to meet minimum requirement
    const defaultAmount = sendAmount && sendAmount > 0 ? sendAmount : 2;
    const normalizedDefault = normalizeAmount(defaultAmount);
    setInputValue(formatInputValue(normalizedDefault));

    // Initialize receive input with current conversion amount
    if (conversion.amountReceived > 0) {
      setReceiveInputValue(formatInputValue(conversion.amountReceived));
    }

    calculateConversionDebounced(
      normalizedDefault,
      sendCurrency,
      receiveCurrency,
      { immediate: true, force: true }
    );
    calculateBridgePreviewDebounced(normalizedDefault, sendCurrency, receiveCurrency);
  }, []);

  // Sync input value with context amount
  useEffect(() => {
    if (sendAmount > 0) {
      const isFocused = amountInputRef.current === document.activeElement;
      setInputValue(
        isFocused ? sendAmount.toString() : formatInputValue(sendAmount)
      );
    } else {
      setInputValue("");
    }
  }, [sendAmount, formatInputValue]);

  // Clear error when currencies change
  useEffect(() => {
    clearError();
  }, [sendCurrency, receiveCurrency, clearError]);

  // Initial calculation after initialization and whenever currencies change externally
  useEffect(() => {
    const previous = lastSyncedValuesRef.current;
    const currenciesChanged =
      previous.from !== sendCurrency || previous.to !== receiveCurrency;
    const normalizedSendAmount = normalizeAmount(sendAmount);
    const amountChanged = previous.amount !== normalizedSendAmount;

    lastSyncedValuesRef.current = {
      amount: normalizedSendAmount,
      from: sendCurrency,
      to: receiveCurrency,
    };

    if (sendAmount <= 0) {
      return;
    }

    if (currenciesChanged) {
      calculateConversionDebounced(
        normalizedSendAmount,
        sendCurrency,
        receiveCurrency,
        { immediate: true, force: true }
      );
      // also get local preview
      calculateBridgePreviewDebounced(normalizedSendAmount, sendCurrency, receiveCurrency);
      return;
    }

    const isInputFocused = amountInputRef.current === document.activeElement;
    if (amountChanged && !isInputFocused) {
      calculateConversionDebounced(
        normalizedSendAmount,
        sendCurrency,
        receiveCurrency,
        { delay: 600, skipIfSame: true }
      );
      calculateBridgePreviewDebounced(normalizedSendAmount, sendCurrency, receiveCurrency);
    }
  }, [
    sendAmount,
    sendCurrency,
    receiveCurrency,
    calculateConversionDebounced,
    calculateBridgePreviewDebounced,
    normalizeAmount,
  ]);

  // Sync inputs when conversion changes (but not when user is typing)
  // Sync inputs when conversion changes (but not when user is typing)
  useEffect(() => {
    // Sync send input - only if user is not currently typing in it
    if (activeInput !== "send") {
      if (conversion.amountSent > 0) {
        setInputValue(formatInputValue(conversion.amountSent));
      } else if (conversion.amountSent === 0 && inputValue !== "") {
        setInputValue("");
      }
    }

    // Sync receive input - only if user is not currently typing in it
    if (activeInput !== "receive") {
      if (conversion.amountReceived > 0) {
        setReceiveInputValue(formatInputValue(conversion.amountReceived));
      } else if (conversion.amountReceived === 0 && receiveInputValue !== "") {
        setReceiveInputValue("");
      }
    }
  }, [conversion.amountSent, conversion.amountReceived, activeInput, formatInputValue]);


  // Real-time update for the opposite input when conversion changes
  useEffect(() => {
    // If user is typing in send input, update receive input in real-time
    if (activeInput === "send" && conversion.amountReceived > 0) {
      setReceiveInputValue(formatInputValue(conversion.amountReceived));
    }

    // If user is typing in receive input, update send input in real-time  
    if (activeInput === "receive" && conversion.amountSent > 0) {
      setInputValue(formatInputValue(conversion.amountSent));
    }
  }, [conversion.amountSent, conversion.amountReceived, activeInput, formatInputValue]);


  // Handle currency swap
  const handleSwapCurrencies = () => {
    clearError();

    const typedAmount = parseInputValue(inputValue);
    const nextSendAmount =
      conversion.amountReceived && conversion.amountReceived > 0
        ? conversion.amountReceived
        : typedAmount || sendAmount || 0;

    const sanitizedAmount = normalizeAmount(nextSendAmount);

    if (sanitizedAmount > 0) {
      setInputValue(formatInputValue(sanitizedAmount));
    } else {
      setInputValue("");
    }

    updateConversion({
      amountSent: sanitizedAmount,
      amountReceived: 0,
      totalAmount: 0,
      fees: 0,
      rate: 0,
      currencyFrom: receiveCurrency,
      currencyTo: sendCurrency,
    });

    calculateConversionDebounced(
      sanitizedAmount,
      receiveCurrency,
      sendCurrency,
      { immediate: true, force: true }
    );
    calculateBridgePreviewDebounced(sanitizedAmount, receiveCurrency, sendCurrency);

    setActiveInput(null);
  };

  // Handle currency changes
  const handleSendCurrencyChange = (newCurrency) => {
    clearError();
    const amount = parseInputValue(inputValue) || sendAmount || 0;
    const normalizedAmount = normalizeAmount(amount);

    let nextReceiveCurrency = receiveCurrency;
    if (receiveCurrency === newCurrency) {
      const availableOptions = currencyOptions.filter(
        (code) => code !== newCurrency
      );
      nextReceiveCurrency = availableOptions[0] || receiveCurrency;
    }

    updateConversion({
      currencyFrom: newCurrency,
      currencyTo: nextReceiveCurrency,
      amountSent: normalizedAmount,
    });

    calculateConversionDebounced(
      normalizedAmount,
      newCurrency,
      nextReceiveCurrency,
      { immediate: true, force: true }
    );
    calculateBridgePreviewDebounced(normalizedAmount, newCurrency, nextReceiveCurrency);

    setActiveInput(null);
  };

  const handleReceiveCurrencyChange = (newCurrency) => {
    clearError();
    const amount = parseInputValue(inputValue) || sendAmount || 0;
    const normalizedAmount = normalizeAmount(amount);

    let nextSendCurrency = sendCurrency;
    if (sendCurrency === newCurrency) {
      const availableOptions = currencyOptions.filter(
        (code) => code !== newCurrency
      );
      nextSendCurrency = availableOptions[0] || sendCurrency;
    }

    updateConversion({
      currencyFrom: nextSendCurrency,
      currencyTo: newCurrency,
      amountSent: normalizedAmount,
    });

    calculateConversionDebounced(
      normalizedAmount,
      nextSendCurrency,
      newCurrency,
      { immediate: true, force: true }
    );
    calculateBridgePreviewDebounced(normalizedAmount, nextSendCurrency, newCurrency);

    setActiveInput(null);
  };

  const parseInputValue = (value) => {
    if (!value || value === "") return 0;

    const numberValue = value.replace(/,/g, "");
    return parseFloat(numberValue) || 0;
  };

  // Improved input validation
  const validateNumberInput = (value) => {
    if (value === "") return true;
    if (value === ".") return true;

    // Allow valid number patterns: digits with optional decimal and up to 2 decimal places
    const numberRegex = /^\d*\.?\d{0,2}$/;
    return numberRegex.test(value);
  };

  // Handle amount change with validation
  const handleAmountChange = (event) => {
    const { value: rawValue } = event.target;
    const sanitizedValue = rawValue.replace(/,/g, "");

    if (!validateNumberInput(sanitizedValue)) {
      return;
    }

    setInputValue(sanitizedValue);
    setActiveInput("send");

    const amount = parseInputValue(sanitizedValue);
    const normalizedAmount = normalizeAmount(amount);

    if (normalizedAmount > 0) {
      updateConversion({
        amountSent: normalizedAmount,
        currencyFrom: sendCurrency,
        currencyTo: receiveCurrency,
      });

      calculateConversionDebounced(
        normalizedAmount,
        sendCurrency,
        receiveCurrency,
        { delay: 600, skipIfSame: true }
      );
      calculateBridgePreviewDebounced(normalizedAmount, sendCurrency, receiveCurrency);
    } else {
      clearError();
      updateConversion({
        amountSent: 0,
        amountReceived: 0,
        rate: 0,
        fees: 0,
        totalAmount: 0,
      });
      calculateConversionDebounced(0, sendCurrency, receiveCurrency, {
        delay: 0,
        force: true,
      });
      calculateBridgePreviewDebounced(0, sendCurrency, receiveCurrency);
    }
  };

  const handleReceiveAmountChange = (event) => {
    const { value: rawValue } = event.target;
    const sanitizedValue = rawValue.replace(/,/g, "");

    if (!validateNumberInput(sanitizedValue)) return;

    setReceiveInputValue(sanitizedValue);
    setActiveInput("receive");

    const amount = parseInputValue(sanitizedValue);
    const normalizedAmount = normalizeAmount(amount);

    if (normalizedAmount > 0) {
      calculateReverseConversionDebounced(
        normalizedAmount,
        sendCurrency,
        receiveCurrency,
        { delay: 600 }
      );
    } else {
      // Clear both inputs
      setInputValue("");
      updateConversion({
        amountSent: 0,
        amountReceived: 0,
        rate: 0,
        fees: 0,
        totalAmount: 0,
      });
    }
  };

  // Handle final input formatting
  const handleInputBlur = () => {
    if (inputValue && inputValue !== "") {
      const formattedValue = formatInputValue(inputValue);
      setInputValue(formattedValue);
    }
  };


  // Format amount with proper currency formatting
  const formatAmount = useCallback(
    (value) => {
      const normalized = normalizeAmount(value);
      if (normalized <= 0) return "0.00";
      return new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(normalized);
    },
    [normalizeAmount]
  );

  const formatRate = useCallback((rate) => {
    if (!rate || rate <= 0) return "0.00";
    return new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 4,
    }).format(rate);
  }, []);

  const rateDisplay = useMemo(() => {
    if (!conversion || !conversion.rate || conversion.rate <= 0) return "";
    const fmtRate = formatRate(conversion.rate);
    let text = `Rate: 1 ${sendCurrency} = ${fmtRate} ${receiveCurrency}`;
    if (conversion.low_rate) {
      const fmtMin = formatAmount(conversion.minimum_amount ?? 0);
      const fmtLow = formatRate(conversion.low_rate);
      const currencyFromCode = conversion.currencyFrom || sendCurrency;
      text += ` / (Below ${fmtMin} ${currencyFromCode} @ ${fmtLow})`;
    }
    return text;
  }, [conversion, sendCurrency, receiveCurrency, formatRate, formatAmount]);

  const handleContinue = () => {
    if (conversion.amountReceived > 0 && conversion.rate > 0) {
      const normalizedSent = normalizeAmount(
        parseInputValue(inputValue) || sendAmount || 0
      );
      const normalizedReceived = normalizeAmount(conversion.amountReceived);
      const normalizedTotal = normalizeAmount(conversion.totalAmount);
      const normalizedFees = normalizeAmount(conversion.fees);

      // Check KYC requirement for transactions >= 200,000 NGN equivalent
      checkAndProceed(
        normalizedSent,
        sendCurrency,
        { type: 'swap' },
        () => {
          updateConversion({
            amountSent: normalizedSent,
            amountReceived: normalizedReceived,
            totalAmount: normalizedTotal,
            fees: normalizedFees,
          });

          navigate("/dashboard/swap/delivery-method");
          onContinue();
        }
      );
    }
  };

  // Check if continue button should be enabled
  const isContinueEnabled =
    conversion.amountReceived > 0 && conversion.rate > 0 &&
    conversion.amountSent >= 2;;

  return (
    <div
      ref={dropdownContainerRef}
      className={`bg-white overflow-x-hidden rounded-lg py-6 w-full mx-auto md:max-w-2xl lg:max-w-4xl ${className}`}
    >
      <div>
        {isInitializing && (
          <div className="absolute inset-0 bg-white bg-opacity-80 z-10 flex items-center justify-center rounded-lg">
            <div className="text-center">
              <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
              <p className="text-gray-600 text-sm">Loading exchange rates...</p>
            </div>
          </div>
        )}

        {/* Show initialization errors */}
        {initError && (
          <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2">
              <span className="flex-1">{initError}</span>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700 whitespace-nowrap"
              >
                Refresh
              </button>
            </div>
          </div>
        )}

        {/* Error Display */}
        {rateError && (
          <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2">
              <span className="flex-1">{rateError}</span>
              <button
                type="button"
                onClick={refreshRate}
                className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700 whitespace-nowrap"
                disabled={loading}
              >
                {loading ? "Retrying..." : "Retry"}
              </button>
            </div>
          </div>
        )}

        {/* You are Sending */}
        <div className="bg-gray-100 rounded-xl p-4 md:p-6 mb-6 transition-all duration-300 ease-in-out border-2 border-transparent hover:border-gray-100 focus-within:border-blue-100 focus-within:bg-blue-50">
          <div className="text-base md:text-lg font-semibold text-gray-600 mb-3 md:mb-4">
            You are Sending
          </div>
          <div className="flex flex-col md:flex-row items-start md:items-center gap-4 md:gap-6">
            <input
              type="text"
              ref={amountInputRef}
              value={inputValue}
              onChange={handleAmountChange}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                }
              }}
              onFocus={() => setActiveInput("send")}
              onBlur={() => {
                handleInputBlur();
                setActiveInput(null);
              }}
              className="text-2xl md:text-3xl lg:text-4xl font-[500] text-gray-900 bg-transparent border-none outline-none w-full md:w-auto md:flex-1 transition-all duration-300 ease-in-out"
              placeholder="0.00"
              inputMode="decimal"
              disabled={isInitializing}
            />
            <div className="w-full md:w-auto">
              <CurrencySelector
                currency={sendCurrency}
                onCurrencyChange={handleSendCurrencyChange}
                excludeCurrency={receiveCurrency}
                options={currencyOptions}
                placement="bottom"
                isOpen={openDropdown === "send"}
                onToggle={(nextState) => handleDropdownToggle("send", nextState)}
                disabled={isInitializing}
              />
            </div>
          </div>
          {inputValue !== "" && (
            <div className="mt-3 md:mt-4">
              {sendAmount <= 0 && (
                <p className="text-red-500 text-sm md:text-base">
                  Please enter an amount greater than 0
                </p>
              )}
              {sendAmount > 0 && sendAmount < 2 && (
                <p className="text-yellow-600 text-sm md:text-base font-medium">
                  Minimum send amount is 2 {sendCurrency}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Exchange Rate Info */}
        <div className="flex flex-row items-center mb-6 md:mb-8 gap-4 md:gap-6">
          <button
            type="button"
            onClick={handleSwapCurrencies}
            className="w-16 h-16 md:w-20 md:h-20 flex items-center justify-center hover:rounded-full cursor-pointer hover:bg-gray-100 transition-all duration-500 ease-in-out transform hover:scale-110 hover:rotate-180 active:scale-95"
            title="Swap currencies"
          >
            <img
              src={swapSymbol}
              alt="swap"
              className="w-22 h-22 md:w-22 md:h-28 object-contain"
            />
          </button>
          <div className="text-sm md:text-base text-gray-600 text-center md:text-left">
            {loading ? (
              <div className="flex items-center justify-center md:justify-start gap-2">
                <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                Loading rates...
              </div>
            ) : conversion.rate > 0 ? (
              <div className="font-semibold leading-snug">{rateDisplay}</div>
            ) : (
              <div className="text-gray-500">Enter amount to see rate</div>
            )}
          </div>
        </div>

        {/* Beneficiary will Receive */}
        <div className="bg-gray-100 rounded-xl p-4 md:p-6 mb-6 transition-all duration-300 ease-in-out border-2 border-transparent hover:border-gray-100 focus-within:border-blue-100 focus-within:bg-blue-50">
          <div className="text-base md:text-lg font-semibold text-gray-600 mb-3 md:mb-4">
            Beneficiary will Receive
          </div>
          <div className="flex flex-col md:flex-row items-start md:items-center gap-4 md:gap-6">
            <div className="w-full md:flex-1">
              <input
                type="text"
                value={receiveInputValue}
                onChange={handleReceiveAmountChange}
                onFocus={() => setActiveInput("receive")}
                onBlur={() => {
                  if (receiveInputValue && receiveInputValue !== "") {
                    setReceiveInputValue(formatInputValue(receiveInputValue));
                  }
                  setActiveInput(null);
                }}
                className="text-2xl md:text-3xl lg:text-4xl font-[500] text-gray-900 bg-transparent border-none outline-none w-full transition-all duration-300 ease-in-out"
                placeholder="0.00"
                inputMode="decimal"
                disabled={isInitializing}
              />
              {/* Local bridge preview for better UX */}
              <div className="text-xs md:text-sm text-gray-500 mt-2">
                {isConverting ? (
                  <span>Calculating preview...</span>
                ) : isValidAmount && convertedAmount ? (
                  <span>
                    Preview: {formatAmount(convertedAmount)} {receiveCurrency}
                    {bridgeCurrency ? ` via ${bridgeCurrency}` : ""}
                    {path && path.length > 0 ? (
                      <span className="ml-1 text-xs text-gray-400">
                        ({path.join(" → ")})
                      </span>
                    ) : null}
                    {rateUsed ? (
                      <span className="ml-1 text-xs text-gray-400">
                        @ rate {JSON.stringify(rateUsed)}
                      </span>
                    ) : null}
                  </span>
                ) : null}
              </div>
            </div>
            <div className="w-full md:w-auto">
              <CurrencySelector
                currency={receiveCurrency}
                onCurrencyChange={handleReceiveCurrencyChange}
                excludeCurrency={sendCurrency}
                options={currencyOptions}
                placement="top"
                isOpen={openDropdown === "receive"}
                onToggle={(nextState) => handleDropdownToggle("receive", nextState)}
                disabled={isInitializing}
              />
            </div>
          </div>
        </div>

        <div className="w-full max-w-md md:max-w-sm lg:max-w-md">
          <Button
            onClick={handleContinue}
            label="Continue"
            image={<ArrowUp />}
            disabled={!isContinueEnabled}
            className="w-full"
          />
          {!isContinueEnabled && (
            <p className="text-red-500 text-sm mt-2 text-center">
              {conversion.amountSent < 2
                ? `Minimum send amount is 2 ${sendCurrency}`
                : "Please enter a valid amount to continue"}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
