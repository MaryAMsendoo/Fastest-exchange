import React, { createContext, useContext, useState, useCallback } from 'react';

// Create context
const DeliveryContext = createContext();

// Create provider
export const DeliveryProvider = ({ children }) => {
  const [formData, setFormData] = useState({});

  //  Safe version of saveFormData to avoid redundant updates
  const saveFormData = useCallback((key, value) => {
    setFormData(prev => {
      // Prevent unnecessary re-render if data hasn't changed
      if (JSON.stringify(prev[key]) === JSON.stringify(value)) {
        return prev; // No change, skip update
      }
      const updated = { ...prev, [key]: value };
    console.log("Form data updated:", updated); // Log the updated form data
    return updated;
    });
  }, []);

  return (
    <DeliveryContext.Provider value={{ formData, saveFormData }}>
      {children}
    </DeliveryContext.Provider>
  );
};

// Hook to use the context
export const useDeliveryContext = () => useContext(DeliveryContext);
