import React, { useEffect, useState } from 'react'
import FormRow from '../Components/molecules/FormRow'
import Button from '../Components/atoms/Button'
import disabledArrow from "../assets/disabledarrow.png"
import ArrowUp from '../Components/atoms/ArrowUp';
import { useNavigate } from 'react-router-dom';
import { useDeliveryContext } from '../Components/auth/DeliveryContext';

export default function BankTransfer() {
const { formData: contextData, saveFormData } = useDeliveryContext();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    bank: '',
    accountNumber: '',
    accountName: '',
    narration: ''
  });

  // on mount prefill the form with any existing data in the context
  useEffect(() => {
  if (contextData.bank) {
    setFormData(contextData.bank);
  }
}, [contextData.bank]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    saveFormData('bank', formData);
    console.log('Form submitted:', formData);

    navigate('payment-method');
  }

  // Check if all required fields are filled
  const isFormValid = formData.bank && formData.accountNumber && formData.accountName;

  return (
    <div className='md:pt-2 px-[2.5%] overflow-x-hidden'>
      <h2 className='text-[var(--primary-color)] text-[1.5rem] font-[700]'>Bank Transfer</h2>
      <p className='text-gray-600 text-[.9rem] '>Input Beneficiary Details</p>

      <div>
        <form onSubmit={handleSubmit} className='mt-6 mb-8 flex flex-col gap-y-6 w-sm text-[var(--primary-color)] '>
          <FormRow
            name="bank"
            value={formData.bank}
            onChange={(e) => handleChange({ target: { name: 'bank', value: e.target.value } })}
            type='text'
            labelText='Bank'
            formVariant='standard'
            placeholder="Recipient's Bank Name"
            required
          />

          <FormRow
            name="accountNumber"
            value={formData.accountNumber}
            onChange={(e) => handleChange({ target: { name: 'accountNumber', value: e.target.value } })}
            labelText='Account Number'
            type='number'
            formVariant='standard'
            placeholder="e.g. 123456678999"
            required
          />
          <FormRow
            name="accountName"
            value={formData.accountName}
            onChange={(e) => handleChange({ target: { name: 'accountName', value: e.target.value } })}
            labelText='Account Name'
            type='text'
            formVariant='standard'
            placeholder="e.g. John Doe"
            required
          />
          <FormRow
            name="narration"
            value={formData.narration}
            onChange={(e) => handleChange({ target: { name: 'narration', value: e.target.value } })}
            labelText='Narration'
            type='text'
            formVariant='standard'
            placeholder="e.g. Housing Allowance"
          />
          <div className='md:w-[180px] w-[200px]'>
            <Button
              label='Continue'
              buttonVariant={isFormValid ? 'primary' : 'disabled'}
              image={!isFormValid ? <img src={disabledArrow} alt="arrow" className='w-4 h-4' /> : <ArrowUp />}
              type="submit"
              disabled={!isFormValid}
            />
          </div>
        </form>
      </div>
    </div>
  )
}