import React, { useState } from 'react';
import FormRow from '../Components/molecules/FormRow';
import Button from '../Components/atoms/Button';
import ArrowUp from '../Components/atoms/ArrowUp';
import { useNavigate } from 'react-router-dom';
import Modal from '../Components/atoms/Modal';
import mockUser from '../Components/MockUser';

export default function EnterIdNumber() {
    const [voterId, setVoterId] = useState('');
    const [message, setMessage] = useState('');
    const [showModal, setShowModal] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = (e) => {
        e.preventDefault();

        if (voterId.trim() === '') {
            setMessage("Voter Id field must not be empty");
            setVoterId('');

            setTimeout(() => {
                setMessage('');
            }, 2000);
            return; // Stop if field is empty
        }

        // Store the ID in mockUser
        mockUser.voterId = voterId;

        // Show modal
        setMessage('');
        setShowModal(true);
        setVoterId('');
    };

    // Function to handle navigation
    const handleContinue = () => navigate('/dashboard/settings');

    return (
        <div className='py-[2%] px-4'>
            <h1 className='text-[#002455] md:text-[1.5rem] text-[1.3rem] font-[700]'>ID Verification</h1>
            <p className='text-[1rem] text-[var(--primary-color)] font-[500] mb-4'>Enter ID Number</p>
            <div className='w-sm'>
                <FormRow
                    value={voterId}
                    onChange={(e) => setVoterId(e.target.value)}
                    labelText='ID Number'
                    labelVariant='default'
                    formVariant='standard'
                    type='number'
                    placeholder='e.g 1130159054'
                />
                <p className='text-red-600 text-sm'>{message}</p>
            </div>
            <div className='md:w-[30%] w-[40%]'>
                <Button onClick={handleSubmit} className='w-full mt-6 ' image={<ArrowUp />} />
            </div>
            {showModal && (
                <Modal
                    onContinue={handleContinue}
                    title='Submitted Successfully'
                    message='We will notify you once review is complete'
                />
            )}
        </div>
    );
}
