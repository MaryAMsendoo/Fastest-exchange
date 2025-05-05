import React from 'react';

// Reusable Button atom with variant-based styling
export default function Button({
  type = "button",
  label = "Continue",
  buttonVariant = "primary", // you can switch variants later
  onClick,
  image,
  className = "",
  ...rest
}) {
  // Base style common to all buttons
  const baseStyle = "rounded-md py-2 font-600 px-8 text-[.8rem] flex items-center justify-center border-[var(--primary-color)] cursor-pointer";

  // Variant styles for different button appearances
  const buttonVariants = {
    primary: "bg-[var(--primary-color)] text-white hover:bg-blue-900 w-full flex items-center justify-center",
    secondary: "bg-white border text-[var(--primary-color)] font-[700] hover:bg-[var(--primary-hover-light)]",
    disabled: "bg-[#E6E6E6] text-[#B8B8B8] cursor-not-allowed",
    login: "text-[#000000] font-[700] text-[1rem]",
  };

  // Apply the style based on the buttonVariant or fallback to primary
  const variantStyle = buttonVariants[buttonVariant] || buttonVariants.primary;

  return (
    // The `disabled` attribute ensures the button is unclickable when variant is 'disabled'
    <button
      className={`${baseStyle} ${variantStyle}  flex justify-center items-center gap-2`}
      type={type}
      onClick={onClick}
      disabled={buttonVariant === 'disabled'}
      {...rest} // Spread the rest of the props to the button here
    >
      <span>{label}</span>
       <span className='w-5 h-5'>{image}</span>
        
    </button>
  );
}
