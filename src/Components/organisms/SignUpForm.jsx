import React, { useState } from 'react';
import FormRow from '../molecules/FormRow';
import Button from '../atoms/Button';
import { useNavigate } from 'react-router-dom';
import arrowrotate from "../../assets/arrowrotate.png";

export default function SignUpForm() {
  const [email, setEmail] = React.useState('');
  const [err, setErr] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email.trim()) {
      navigate('/comfirm-email'); // Change '/dashboard' to your desired route
    } else {
      setEmail("Please enter your email.")
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className='flex flex-col justify-center h-[80vh] items-center px-[10%]'
    >
      <div className='flex gap-3 flex-col'>
        <div className='text-center flex flex-col gap-2'>
          <h2 className='text-[var(--primary-color)] font-[700] text-[1.6rem]'>
            Sign <span className='text-[var(--secondary-color)]'>Up</span>
          </h2>
          <button
            type='button'
            className='font-[500] text-[#515151] text-[.9rem] cursor-pointer'
          >
            Sign up with Google or enter your details
          </button>
        </div>

        <FormRow
          labelText='Email'
          id='email'
          type='email'
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          inputVariant='underline'
          labelVariant='default'
          formVariant='floating'
          required
        />
      </div>


      <div className='w-full mt-5'>
        <Button label='Continue with Email' image={<img src={arrowrotate} alt='Next'/>} buttonVariant='primary' type='submit' className='w-full'/>
      </div>
    </form>
  );
}
