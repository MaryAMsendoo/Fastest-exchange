// src/components/PaymentMethodLayout.js
import { useState, useEffect, useRef } from "react";
import { Banknote, Landmark, PanelLeftOpen, Wallet } from "lucide-react";
import { useSwap } from "../context/SwapContext";
import BankTransferPaymentMethod from "../pages/BankTransferPaymentMethod";
import MobileMoneyPaymentMethod from "../pages/MobileMoneyPaymentMethod";
import CashPaymentMethod from "../pages/CashPaymentMethod";
import CryptoPaymentMethod from "../pages/CryptoPaymentMethod";

// Default icon mapping - can be extended or overridden by API
const defaultIconMap = {
  "bank-transfer": Landmark,
  "mobile-money": Banknote,
  cash: PanelLeftOpen,
  bep20: Wallet,
  erc20: Wallet,
  trc20: Wallet,
};

export default function PaymentMethodLayout() {
  const { conversion, setPaymentMethod, availableMethods } = useSwap();
  const [activePaymentMethod, setActivePaymentMethod] = useState("");
  const hasUserSelected = useRef(false);

  // Get payment method configuration from API or use defaults
  const getPaymentMethodConfig = (methodId) => {
    // Check if API provides configuration via availableMethods
    const apiConfig = availableMethods.paymentMethodsConfig?.[methodId];
    
    if (apiConfig) {
      return {
        label: apiConfig.label || apiConfig.name || methodId,
        icon: defaultIconMap[methodId] || Wallet,
        description: apiConfig.description || "",
      };
    }

    // Return minimal config with method ID as label
    return {
      label: methodId,
      icon: defaultIconMap[methodId] || Wallet,
      description: "",
    };
  };

  // Get display name for a payment method
  const getMethodDisplayName = (methodId) => {
    const config = getPaymentMethodConfig(methodId);
    return config.label || methodId;
  };

  // Initialize active payment method only once on mount
  useEffect(() => {
    if (!hasUserSelected.current) {
      const initialMethod =
        conversion.paymentMethod ||
        availableMethods.paymentMethods?.[0] ||
        "";
      setActivePaymentMethod(initialMethod);
      if (initialMethod && initialMethod !== conversion.paymentMethod) {
        setPaymentMethod(initialMethod);
      }
    }
  }, []);

  // Update active method when available methods change, but only if user hasn't manually selected
  useEffect(() => {
    if (
      !hasUserSelected.current &&
      availableMethods.paymentMethods?.length > 0
    ) {
      const firstAvailableMethod = availableMethods.paymentMethods[0];
      if (
        firstAvailableMethod &&
        firstAvailableMethod !== activePaymentMethod
      ) {
        setActivePaymentMethod(firstAvailableMethod);
        setPaymentMethod(firstAvailableMethod);
      }
    }
  }, [availableMethods.paymentMethods, activePaymentMethod, setPaymentMethod]);

  const handlePaymentMethodSelect = (method) => {
    // Only allow selection of available methods
    if (availableMethods.paymentMethods?.includes(method)) {
      hasUserSelected.current = true; // Mark that user has made a selection
      setActivePaymentMethod(method);
      setPaymentMethod(method);
    }
  };

  // Determine heading and message based on available methods
  let heading = "";
  let message = "";

  // If only one payment method is available, show specific message
  if (availableMethods.paymentMethods?.length === 1) {
    const methodName = availableMethods.paymentMethods[0];
    const methodDisplayName = getMethodDisplayName(methodName);

    message = methodDisplayName ? `Pay using ${methodDisplayName}` : "";
    heading = methodDisplayName;
  }

  // Full-screen message if no payment methods available
  if (!availableMethods.paymentMethods?.length) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] text-center p-6 rounded-lg border border-yellow-200 bg-yellow-50">
        <h2 className="text-3xl font-bold text-yellow-700 mb-2"></h2>
        <p className="text-yellow-700 max-w-md">
          {conversion.currencyFrom ? `No payment methods available for ${conversion.currencyFrom}.` : ""}
        </p>
      </div>
    );
  }

  // Render the appropriate payment component based on active method
  const renderPaymentComponent = () => {
    switch (activePaymentMethod) {
      case "bank-transfer":
        return <BankTransferPaymentMethod key="bank-transfer" />;
      case "mobile-money":
        return <MobileMoneyPaymentMethod key="mobile-money" />;
      case "cash":
        return <CashPaymentMethod key="cash" />;
      case "bep20":
      case "erc20":
      case "trc20":
        return <CryptoPaymentMethod key={activePaymentMethod} />;
      default:
        return null;
    }
  };

  return (
    <div className="md:pt-0 pt-3 px-[2.5%]">
      <div className="">
        {heading && (
          <h2 className="text-[var(--primary-color)] md:text-5xl text-4xl font-bold pt-6 md:pt-6">
            {heading}
          </h2>
        )}
        {message && <p className="text-gray-400 text-[1rem] pt-2 pb-3">{message}</p>}

        {/* Payment method selection tabs - Only show available methods */}
        {availableMethods.paymentMethods?.length > 1 && (
          <div className="w-full max-w-3xl grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-[.9rem] font-[600] mt-4">
            {availableMethods.paymentMethods.map((methodId) => {
              const method = getPaymentMethodConfig(methodId);
              if (!method) return null;

              const Icon = method.icon;
              const isActive = activePaymentMethod === methodId;

              return (
                <button
                  key={methodId}
                  type="button"
                  onClick={() => handlePaymentMethodSelect(methodId)}
                  className={`flex px-3 gap-2 py-3 rounded-xl cursor-pointer border-2 items-center justify-center transition-all duration-200 text-center whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-400 ${
                    isActive
                      ? "bg-[var(--primary-color)] border-[var(--primary-color)] shadow-md"
                      : "border-gray-200 hover:bg-gray-50 hover:border-gray-300"
                  }`}
                  aria-pressed={isActive}
                  title={method.description}
                  aria-label={method.label ? `${method.label} payment method` : ""}
                >
                  <Icon
                    className={`w-6 h-6 transition-colors ${
                      isActive
                        ? "text-[#2BD5FF]"
                        : "text-[var(--primary-color)]"
                    }`}
                  />
                  <span
                    className={`truncate transition-colors text-sm font-semibold ${
                      isActive ? "text-white" : "text-gray-600"
                    }`}
                  >
                    {method.label}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Show message if only one method available */}
        {availableMethods.paymentMethods?.length === 1 && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-3">
            <p className="text-blue-700 text-sm">
              {getPaymentMethodConfig(availableMethods.paymentMethods[0])?.label && (
                <>
                  Payment method automatically selected based on your currency:{" "}
                  <strong>
                    {getPaymentMethodConfig(availableMethods.paymentMethods[0])?.label}
                  </strong>
                </>
              )}
            </p>
          </div>
        )}

        {/* No methods message handled by early return */}
      </div>

      {/* Render the selected payment method component */}
      <div className="mt-6">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 sm:p-6">
          {renderPaymentComponent()}
        </div>
      </div>
    </div>
  );
}
