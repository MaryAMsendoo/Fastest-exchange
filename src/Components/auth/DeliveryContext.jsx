// DeliveryContext.js
import { createContext, useContext, useState } from "react";

// Create the context
const DeliveryContext = createContext();

// Provider component
export const DeliveryProvider = ({ children }) => {
  const [formData, setFormData] = useState({
    method: '', // "bank" or "mobile"
    data: {
      amountSending: '',
      amountReceiving: '',
      agent: '',
      receiverName: '',
      receiverNumber: '',
      narration: '',
    }
  });

  // Save form data
  const saveFormData = (method, data) => {
    setFormData({ method, data });
  };

  // Clear/reset form data
  const clearFormData = () => {
    setFormData({
      method: '',
      data: {
        amountSending: '',
        amountReceiving: '',
        agent: '',
        receiverName: '',
        receiverNumber: '',
        narration: '',
      }
    });
  };

  return (
    <DeliveryContext.Provider value={{ formData, saveFormData, clearFormData }}>
      {children}
    </DeliveryContext.Provider>
  );
};

// Custom hook to access the context
export const useDeliveryContext = () => useContext(DeliveryContext);
