import React, { useState } from 'react';
import FormRow from '../Components/molecules/FormRow';
import Button from '../Components/atoms/Button';
import ArrowUp from '../Components/atoms/ArrowUp';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Modal from '../Components/atoms/Modal';
import { useCreateKYC } from '../hooks/useKYC';
import { KYC_DOC_TYPES, validateIdNumber } from '../services/KYCService';

export default function EnterIdNumber() {
    const [searchParams] = useSearchParams();
    const countryCode = searchParams.get('countryCode');
    const apiDocType = searchParams.get('apiDocType');
    
    const [idNumber, setIdNumber] = useState('');
    const [error, setError] = useState('');
    const [showModal, setShowModal] = useState(false);
    const navigate = useNavigate();
    
    const { mutate: createKYC, loading, error: apiError } = useCreateKYC();

    const handleInputChange = (e) => {
        const value = e.target.value;
        setIdNumber(value);
        
        // Clear error when user starts typing
        if (error) {
            setError('');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Client-side validation
        const validationError = validateIdNumber(apiDocType, idNumber, countryCode);
        if (validationError) {
            setError(validationError);
            return;
        }

        try {
            const kycData = {
                doc_type: apiDocType,
                doc_number: idNumber.trim(),
                country: countryCode,
            };

            const result = await createKYC(kycData);
            
            // Log for debugging
            console.log('KYC created successfully:', result);
            
            setShowModal(true);
            setIdNumber('');
            
        } catch (error) {
            console.error('KYC submission error:', error);
            setError(error.message || 'Failed to submit KYC. Please try again.');
        }
    };

    const handleContinue = () => {
        setShowModal(false);
        navigate('/dashboard/settings');
    };

    const getDocumentLabel = () => {
        return KYC_DOC_TYPES[apiDocType] || 'ID Number';
    };

    const getPlaceholderText = () => {
        switch (apiDocType) {
            case 'NIN':
                return countryCode === 'NG' ? 'Enter 11-digit NIN' : 'Enter your NIN';
            case 'PASSPORT':
                return 'Enter passport number';
            case 'DL':
                return 'Enter driving license number';
            case 'PVC':
                return 'Enter voters card number';
            default:
                return 'Enter your ID number';
        }
    };

    // Show error message (either validation or API error)
    const displayError = error || apiError;

    return (
        <div className='py-[2%] px-4'>
            <h1 className='text-[#002455] md:text-[1.5rem] text-[1.3rem] font-[700]'>
                ID Verification
            </h1>
            <p className='text-[1rem] text-[var(--primary-color)] font-[500] mb-4'>
                Enter {getDocumentLabel()}
            </p>
            
            <form onSubmit={handleSubmit}>
                <div className='w-sm'>
                    <FormRow
                        inputProps={{
                            type: 'text',
                            value: idNumber,
                            onChange: handleInputChange,
                            placeholder: getPlaceholderText(),
                            disabled: loading
                        }}
                        labelText={getDocumentLabel()}
                        labelVariant='default'
                        formVariant='standard'
                        inputVariant='default'
                    />
                    {displayError && (
                        <p className='text-red-600 text-sm mt-1'>{displayError}</p>
                    )}
                </div>
                
                <div className='md:w-[30%] w-[40%]'>
                    <Button 
                        type="submit"
                        className='w-full mt-6' 
                        image={<ArrowUp />}
                        disabled={loading || !idNumber.trim()}
                        text={loading ? 'Submitting...' : 'Submit'}
                    />
                </div>
            </form>
            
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