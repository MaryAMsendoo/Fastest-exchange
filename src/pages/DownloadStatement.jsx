import React, { useState } from 'react'
import FormRow from '../Components/molecules/FormRow';
import { useUser } from '../Components/auth/UserContext';
import Button from '../Components/atoms/Button';
import disabled from '../assets/disabledarrow.png';
import active from '../assets/arrowrotate.png';
import Modal from '../Components/atoms/Modal';
import { useNavigate } from 'react-router-dom';
import ArrowUp from '../Components/atoms/ArrowUp';

export default function DownloadStatement() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [showModal, setShowModal] = useState(false);
  const { user } = useUser();
  const navigate = useNavigate('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (from && to) {
      setShowModal(true);
    }
  };

  const handleContinue = () => {
    setShowModal(false);
    navigate("/dashboard");
  };


  return (
    <div className='py-[5%] md:px-[2%] p-2 pt-20 md:pt-10 overflow-x-hidden w-full max-w-full'>
     <h2 className="text-4xl font-bold text-[var(--primary-color)] mb-2">Account Statement</h2>
     <p className='text-gray-400 text-[.9rem] mb-8'>Input details of transaction statement</p>

     <div className='flex flex-col gap-6 md:w-[400px] w-full'>
        <FormRow
          type='date'
          formVariant='standard'
          labelText='From this date'
          value={from}
          onChange={(e) => setFrom(e.target.value)}
          labelClassName='text-gray-400'
          inputClassName='text-gray-400'
        />
         <FormRow
          type='date'
          formVariant='standard'
          labelText='To this date'
          value={to}
          onChange={(e) => setTo(e.target.value)}
          labelClassName='text-gray-400'
          inputClassName='text-gray-400'
        />
         <p className='text-gray-400 text-[.8rem]'>Your statement will be forwarded to your email address <span>{user?.email || 'your email'}</span> in a few minutes.</p>

         <div className='w-[210px] md:w-[250px] self-start'>
            <Button
              onClick={handleSubmit}
              label='Continue'
              buttonVariant={from && to ? "primary" : "disabled"}
              image={<img src={from && to ? active : disabled} alt='continue' />}
            />
         </div>
        {showModal && (
          <Modal
            onContinue={handleContinue}
            onClose={() => setShowModal(false)}
            title='Successful!'
            message='You will receive your transaction statement in a few minutes'
          />
        )}
     </div>
    </div>
  )
}
