import React, { useState, useRef, useEffect } from 'react';

/**
 * Pin - A reusable component for secure PIN code entry
 * 
 * @param {Object} props
 * @param {number} props.length - Number of PIN digits (default: 4)
 * @param {function} props.onChange - Callback when PIN changes (returns complete PIN string)
 * @param {function} props.onComplete - Callback when all digits are filled (returns complete PIN string)
 * @param {boolean} props.secure - Whether to mask the PIN (default: true)
 * @param {boolean} props.autoFocus - Whether to focus the first input on mount (default: true)
 * @param {string} props.initialValue - Initial PIN value (default: '')
 * @param {string} props.className - Additional CSS class for the container
 * @param {string} props.inputClassName - Additional CSS class for each input
 */
const Pin = ({
  length = 4,
  onChange,
  onComplete,
  secure = true, // Set secure to true by default
  autoFocus = true,
  initialValue = '',
  className = '',
  inputClassName = '',
}) => {
  // State to hold the PIN values as an array
  const [values, setValues] = useState(Array(length).fill(''));
  
  // Array of refs for each input field
  const inputRefs = useRef([]);
  
  // Initialize refs on mount
  useEffect(() => {
    inputRefs.current = inputRefs.current.slice(0, length);
  }, [length]);
  
  // Set initial value if provided
  useEffect(() => {
    if (initialValue) {
      const initialValueArray = initialValue.split('').slice(0, length);
      setValues(prevValues => {
        const newValues = [...prevValues];
        initialValueArray.forEach((val, idx) => {
          newValues[idx] = val;
        });
        return newValues;
      });
    }
  }, [initialValue, length]);
  
  // Auto-focus first input on mount if autoFocus is true
  useEffect(() => {
    if (autoFocus && inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, [autoFocus]);

  // Handle input change
  const handleChange = (index, e) => {
    const value = e.target.value;
    
    // Only proceed if the input is a single digit or empty
    if (value === '' || /^\d$/.test(value)) {
      // Update the values array
      const newValues = [...values];
      newValues[index] = value;
      setValues(newValues);
      
      // Call onChange callback if provided
      if (onChange) {
        onChange(newValues.join(''));
      }
      
      // Move focus to next input if current input is filled
      if (value !== '' && index < length - 1) {
        inputRefs.current[index + 1].focus();
      }
      
      // Check if all fields are filled and call onComplete
      if (value !== '' && !newValues.includes('') && onComplete) {
        onComplete(newValues.join(''));
      }
    }
  };

  // Handle backspace key
  const handleKeyDown = (index, e) => {
    // If backspace is pressed and current field is empty, move to previous field
    if (e.key === 'Backspace' && !values[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  // Handle paste event
  const handlePaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text/plain').trim();
    
    // Check if pasted data contains only digits
    if (/^\d+$/.test(pasteData)) {
      const digits = pasteData.split('').slice(0, length);
      
      const newValues = [...values];
      digits.forEach((digit, idx) => {
        if (idx < length) {
          newValues[idx] = digit;
        }
      });
      
      setValues(newValues);
      
      // Move focus to the appropriate input based on pasted data length
      const focusIndex = Math.min(digits.length, length - 1);
      if (inputRefs.current[focusIndex]) {
        inputRefs.current[focusIndex].focus();
      }
      
      // Call callbacks
      if (onChange) {
        onChange(newValues.join(''));
      }
      
      if (!newValues.includes('') && onComplete) {
        onComplete(newValues.join(''));
      }
    }
  };

  // Render a filled dot for values
  const renderInputDisplay = (value) => {
    if (!value) return null;
    if (!secure) return value;
    return '•'; // Black dot for secure display
  };

  return (
    <div className={`flex gap-2 ${className}`}>
      {Array.from({ length }).map((_, index) => (
        <div key={index} className="relative">
          <input
            ref={el => inputRefs.current[index] = el}
            type="text" // Keep as text so we can override the display
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={1}
            value={values[index]}
            onChange={(e) => handleChange(index, e)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onPaste={index === 0 ? handlePaste : undefined}
            className={`
              w-12 h-12 text-center text-lg font-medium 
              bg-gray-100 border border-gray-200 
            rounded focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500
              ${secure && values[index] ? 'text-transparent' : ''}
              ${inputClassName}
            `}
            aria-label={`PIN digit ${index + 1}`}
          />
          {secure && values[index] && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <span className="text-lg">•</span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default Pin;