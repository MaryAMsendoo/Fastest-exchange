import React, { useState } from 'react'
import FormRow from '../Components/molecules/FormRow';
import { useUser } from '../Components/auth/UserContext';
import Button from '../Components/atoms/Button';
import disabled from '../assets/disabledarrow.png';
import active from '../assets/arrowrotate.png';
import Modal from '../Components/atoms/Modal';
import { useNavigate } from 'react-router-dom';

export default function DownloadStatement() {
    const [from, setFrom] = useState("");
    const [to, setTo] = useState("");
    const [showModal, setShowModal] = useState(false);
    const {user} = useUser();
    const navigate = useNavigate('');

    const handleSubmit = (e) =>{
        setShowModal(false);
        e.preventDefault();
        
        if(from !== '' && to !== ''){
            setShowModal(true);
        }
    }

    const handleContinue = () => {
        navigate("/dashboard");
    }


  return (
    <div className='py-[5%] px-[2%]'>
     <h2 className="text-2xl font-bold text-[var(--primary-color)] mb-2">Transaction History</h2>
     <p className='text-gray-600 text-[.9rem] mb-8'>Input details of transaction statement</p>

     <div className='flex flex-col gap-6'>
        <FormRow type='date' formVariant='standard' labelText='From this date' value={from} onChange={(e) => setFrom(e.target.value)} />
         <FormRow type='date' formVariant='standard' labelText='To this date' value={to} onChange={(e) => setTo(e.target.value)}/>
         <p className='text-gray-600 text-[.8rem]'>Your statement will be forwarded to your email address <span>{user?.email || 'your email'}</span> in a few minutes.</p>

         <div className='w-[160px]'>
            <Button onClick={handleSubmit} label='Continue' buttonVariant={from !== '' && to !== '' ? "Primary" : "disabled"} image={<img src={from !== '' && to !== '' ? active : disabled} alt='continue'/>}/>
         </div>
        {showModal &&  <Modal onContinue={handleContinue} title='Successful!' message='You will receive your bank statement in a few minutes'/>}
     </div>
    </div>
  )
}
