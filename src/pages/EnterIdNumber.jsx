import React, { useState } from 'react';
import FormRow from '../Components/molecules/FormRow';
import Button from '../Components/atoms/Button';
import ArrowUp from '../Components/atoms/ArrowUp';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Modal from '../Components/atoms/Modal';
import { useCreateKYC } from '../hooks/useKYC';
import { KYC_DOC_TYPES } from '../services/KYCService';

export default function EnterIdNumber() {
    const [searchParams] = useSearchParams();
    const countryCode = searchParams.get('countryCode');
    const apiDocType = searchParams.get('apiDocType');
    
    const [idNumber, setIdNumber] = useState('');
    const [message, setMessage] = useState('');
    const [showModal, setShowModal] = useState(false);
    const navigate = useNavigate();
    
    const { mutate: createKYC, loading } = useCreateKYC();

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!idNumber.trim()) {
            setMessage("ID Number field must not be empty");
            setTimeout(() => setMessage(''), 2000);
            return;
        }

        try {
            const kycData = {
                doc_type: apiDocType,
                doc_number: idNumber,
                country: countryCode,
            };

            await createKYC(kycData);
            
            setShowModal(true);
            setIdNumber('');
            
        } catch (error) {
            setMessage(error.message || 'Failed to submit KYC');
            setTimeout(() => setMessage(''), 3000);
        }
    };

    const handleContinue = () => navigate('/dashboard/settings');

    const getDocumentLabel = () => {
        return KYC_DOC_TYPES[apiDocType] || 'ID Number';
    };

    return (
        <div className='py-[2%] px-4'>
            <h1 className='text-[#002455] md:text-[1.5rem] text-[1.3rem] font-[700]'>ID Verification</h1>
            <p className='text-[1rem] text-[var(--primary-color)] font-[500] mb-4'>Enter {getDocumentLabel()}</p>
            
            <div className='w-sm'>
                <FormRow
                    value={idNumber}
                    onChange={(e) => setIdNumber(e.target.value)}
                    labelText={getDocumentLabel()}
                    labelVariant='default'
                    formVariant='standard'
                    type='text'
                    placeholder='Enter your ID number'
                    disabled={loading}
                />
                <p className='text-red-600 text-sm min-h-[20px]'>{message}</p>
            </div>
            
            <div className='md:w-[30%] w-[40%]'>
                <Button 
                    onClick={handleSubmit} 
                    className='w-full mt-6' 
                    image={<ArrowUp />}
                    disabled={loading || !idNumber.trim()}
                >
                    {loading ? 'Submitting...' : 'Submit'}
                </Button>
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