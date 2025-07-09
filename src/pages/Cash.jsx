import React, { useEffect, useState } from 'react'
import FormRow from '../Components/molecules/FormRow'
import Button from '../Components/atoms/Button'
import disabledArrow from "../assets/disabledarrow.png"
import ArrowUp from '../Components/atoms/ArrowUp';
import { useNavigate } from 'react-router-dom';
import { useDeliveryContext } from '../Components/auth/DeliveryContext';

export default function Cash() {
  const { formData: contextData, saveFormData } = useDeliveryContext();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    recipientName: '',
    recipientIdNumber: '',
    phoneNumber: '',
    narration: ''
  });

  // on mount prefill the form with any existing data in the context
  useEffect(() => {
    if (contextData.cash) {
      setFormData(contextData.cash);
    }
  }, [contextData.cash]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    saveFormData('cash', formData);
    console.log('Form submitted:', formData);

    navigate('payment-method');
  }

  // Check if all required fields are filled
  const isFormValid = formData.recipientName && formData.recipientIdNumber && formData.phoneNumber;

  return (
    <div className='md:pt-2 px-[2.5%] overflow-x-hidden relative'>
      <div className='flex justify-between'>
        <div>
          <h2 className='text-[var(--primary-color)] text-[1.5rem] font-[700]'>Cash</h2>
          <p className='text-gray-600 text-[.9rem] '>Input Beneficiary Details</p>
        </div>
        {/* receivers information card */}
        <div className='bg-pink-50 w-[200px] font-[600] rounded p-2 text-sm absolute right-0 top-0'>
          <p><span className='text-[var(--secondary-color)]'> Receivers will contact our agent to recieve cash via: </span> hello@fastest.exchange <span className='text-[var(--secondary-color)]'>or Call:</span> +256780433930</p>
        </div>
      </div>
      <div>
        <form onSubmit={handleSubmit} className='mt-6 mb-8 w-sm flex flex-col gap-y-6 text-[var(--primary-color)] '>
          <FormRow
            name="recipientName"
            value={formData.recipientName}
            onChange={(e) => handleChange({ target: { name: 'recipientName', value: e.target.value } })}
            type='text'
            labelText="Recipient's Name"
            formVariant='standard'
            placeholder="e.g John Doe"
            required
          />

          <FormRow
            name="recipientIdNumber"
            value={formData.recipientIdNumber}
            onChange={(e) => handleChange({ target: { name: 'recipientIdNumber', value: e.target.value } })}
            labelText="Recipient's ID Number"
            type='number'
            formVariant='standard'
            placeholder="e.g. 123456678999"
            required
          />
          <FormRow
            name="phoneNumber"
            value={formData.phoneNumber}
            onChange={(e) => handleChange({ target: { name: 'phoneNumber', value: e.target.value } })}
            labelText='Phone Number'
            type='text'
            formVariant='standard'
            placeholder="e.g. 123456678999"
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