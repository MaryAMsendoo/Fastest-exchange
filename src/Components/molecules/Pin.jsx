import React, { useRef, useEffect } from 'react';

const Pin = ({
  length = 4,
  value = '',
  onChange,
  onComplete,
  secure = true,
  autoFocus = true,
  className = '',
  inputClassName = '',
}) => {
  const inputRefs = useRef([]);

  useEffect(() => {
    inputRefs.current = inputRefs.current.slice(0, length);
    if (autoFocus && inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, [length, autoFocus]);

  const handleChange = (e, index) => {
    const char = e.target.value;
    if (!/^\d?$/.test(char)) return;
    const newValue = value.split('');
    newValue[index] = char;
    const updated = newValue.join('');

    // console.log('handleChange:', { index, char, updated });
    onChange(updated);
    if (char && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
    if (updated.length === length && updated.split('').every(c => c) && onComplete) {
      // console.log('Calling onComplete with:', updated);
      onComplete(updated);
    }

  };

  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace' && !value[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const paste = e.clipboardData.getData('text').trim();
    if (/^\d+$/.test(paste)) {
      const digits = paste.slice(0, length).split('');
      const updated = digits.join('');
      onChange(updated);
      const focusIndex = Math.min(digits.length, length - 1);
      inputRefs.current[focusIndex]?.focus();
      if (digits.length === length && onComplete) {
        onComplete(updated);
      }
    }
  };

  return (
    <div className={`flex gap-2 ${className}`}>
      {Array.from({ length }).map((_, i) => (
        <div key={i} className="relative">
          <input
            ref={(el) => (inputRefs.current[i] = el)}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={value[i] || ''}
            onChange={(e) => handleChange(e, i)}
            onKeyDown={(e) => handleKeyDown(e, i)}
            onPaste={i === 0 ? handlePaste : undefined}
            className={`
              w-12 h-12 text-center text-lg font-medium 
              bg-gray-100 border border-gray-200 
              rounded focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500
              ${secure && value[i] ? 'text-transparent' : ''}
              ${inputClassName}
            `}
          />
          {secure && value[i] && (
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
