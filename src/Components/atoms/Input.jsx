import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

/**
 * Reusable Input component with variant-based styling and password toggle.
 * Accepts custom style through `inputVariant` prop.
 */
export default function Input({
  type = 'text',
  as,
  placeholder = 'Enter information',
  value,
  onChange,
  className,
  inputVariant = 'default',
  children,
  ...rest
}) {
  const [showPassword, setShowPassword] = useState(false);
  
  // Determine actual input type
  const inputType = type === 'password' && showPassword ? 'text' : type;
  const isPasswordField = type === 'password';

  // Base input styles common to all variants
  const baseStyle = 'w-full text-gray-800 py-3 px-2 text-[1rem] focus:outline-none placeholder:text-[1rem]';

  // Variant styles for different input appearances
  const inputVariants = {
    underline: 'border-b-2 pl-14 border-[#002D62] focus:border-[#002D62]',
    default: 'bg-[#F7F7F7] shadow border-gray-300 focus:ring-blue-500',
  };

  // Apply the appropriate variant or fallback to baseStyle
  const variantStyle = inputVariants[inputVariant] || inputVariants.default;

  // If it's a password field, wrap in a container for the eye icon
  if (isPasswordField) {
    return (
      <div className="relative w-full">
        <input
          type={inputType}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`${baseStyle} ${variantStyle} ${className} pr-10`}
          {...rest}
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-800 focus:outline-none"
          aria-label={showPassword ? 'Hide password' : 'Show password'}
        >
          {showPassword ? (
            <EyeOff className="w-5 h-5" />
          ) : (
            <Eye className="w-5 h-5" />
          )}
        </button>
      </div>
    );
  }

  // Support rendering a <select> when `as` is provided
  if (as === 'select') {
    return (
      <select
        value={value}
        onChange={onChange}
        className={`${baseStyle} ${variantStyle} ${className}`}
        {...rest}
      >
        {children}
      </select>
    );
  }

  // Support textarea
  if (as === 'textarea') {
    return (
      <textarea
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`${baseStyle} ${variantStyle} ${className}`}
        {...rest}
      >
        {children}
      </textarea>
    );
  }

  // For non-password fields, render as before
  return (
    <input
      type={inputType}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className={`${baseStyle} ${variantStyle} ${className}`}
      {...rest}
    />
  );
}