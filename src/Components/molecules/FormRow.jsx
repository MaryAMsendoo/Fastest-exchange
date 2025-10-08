import React from 'react';
import Label from '../atoms/Label';
import Input from '../atoms/Input';

/**
 * FormRow is a reusable molecule component that combines a Label and Input.
 * You can customize labelText, inputVariant, labelVariant, etc.
 */
export default function FormRow({
  labelText,
  id,
  type = 'text',
  value,
  name,
  onChange,
  placeholder = '',
  inputVariant = 'default',
  labelVariant = 'default',
  required = false,
  inputProps = {},
  formVariant = 'floating' // 'standard' | 'floating'
}) {
  const isFloating = formVariant === 'floating';

  return (
    <div className={`relative ${isFloating ? 'pt-5' : ''}`}>

      <Label
        htmlFor={id}
        text={labelText}
        labelVariant={labelVariant}
        className={isFloating
          ? 'absolute top-[34px] text-[1.1rem] transition-all pointer-events-none'
          : ''}
      />
      <Input
        id={id}
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={isFloating ? ' ' : placeholder}
        inputVariant={inputVariant}
        required={required}
        {...inputProps}
        className={isFloating ? 'pl-[85px] pl-0' : ''}
      />

    </div>
  );
}
