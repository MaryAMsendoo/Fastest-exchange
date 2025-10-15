import React from 'react';

/**
 * Reusable Label component with variant-based styling.
 * Accepts custom style through `labelVariant` prop.
 */
export default function Label({
  htmlFor,
  text = 'Label Text',
  labelVariant = 'default', //you can switch variants later
  className = '',
  ...rest
}) {
  // Base label styles common to all variants
  const baseStyle = 'block mb-1 text-[1.1rem] font-[500]';

  // Variant styles for different label appearances
  const labelVariants = {
    default: 'text-gray-500 font-[400]',
    dark:    'text-gray-900',
    light:   'text-white',
    error:   'text-red-500',
  };

  // Apply the appropriate variant or fallback to default
  const variantStyle = labelVariants[labelVariant] || labelVariants.default;

  return (
    <label
      htmlFor={htmlFor}
      className={`${baseStyle} ${variantStyle} ${className}`}
      {...rest} // Spread any other props to the label
    >
      {text}
    </label>
  );
}
