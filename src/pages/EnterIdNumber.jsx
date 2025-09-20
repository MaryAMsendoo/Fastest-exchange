import React, { useState } from 'react';
import FormRow from '../Components/molecules/FormRow';
import Button from '../Components/atoms/Button';
import ArrowUp from '../Components/atoms/ArrowUp';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import Modal from '../Components/atoms/Modal';
import { useVerifyKYC } from '../hooks/useKYC';
import { KYC_DOC_TYPES, validateIdNumber } from '../services/KYCService';
import { useUser } from '../Components/auth/UserContext';

export default function EnterIdNumber() {
    const params = useParams();
    const [searchParams] = useSearchParams();
    
    // Get from query parameters first (if coming from updated DocumentType)
    let countryCode = searchParams.get('country');
    let apiDocType = searchParams.get('apiDocType');
    
    // Get from path params - use the docType parameter
    const docTypeFromPath = params.docType;
    
    console.log('Doc type from path params:', docTypeFromPath);
    console.log('All params:', params);
    
    // If no query params, get from path params
    if (!apiDocType && docTypeFromPath) {
        // Map URL doc types to API types
        const docTypeMapping = {
            'voter-id': 'PVC',
            'national-id': 'NIN',
            'drivers-license': 'DL',
            'passport': 'PASSPORT'
        };
        
        apiDocType = docTypeMapping[docTypeFromPath] || 'PVC';
    }
    
    // Default country if not provided
    if (!countryCode) {
        countryCode = 'NG'; // Default to Nigeria
    }
    
    const [idNumber, setIdNumber] = useState('');
    const [error, setError] = useState('');
    const [showModal, setShowModal] = useState(false);
    const navigate = useNavigate();
    
    const { user, setUser } = useUser();
    const { mutate: verifyKYC, loading, error: apiError } = useVerifyKYC();

    const handleInputChange = (e) => {
        const value = e.target.value;
        setIdNumber(value);
        
        if (error) {
            setError('');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
       
        // Check if required params are missing
        if (!countryCode || !apiDocType) {
            setError('Missing required information. Please go back and select your document type and country.');
            return;
        }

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

            console.log('Sending to /api/kyc/verify/ with payload:', kycData);

            const result = await verifyKYC(kycData);
            
            console.log('KYC verification result:', result);
            
            // Update user context with KYC information
            if (result && user) {
                setUser(prev => ({
                    ...prev,
                    kyc: {
                        ...prev.kyc,
                        id: result.id,
                        status: result.status || 'pending',
                        doc_type: result.doc_type,
                        doc_number: result.doc_number,
                        country: result.country,
                        submitted_at: result.created_at || result.submitted_at || new Date().toISOString(),
                        verification_id: result.verification_id,
                    },
                    hasSubmittedKYC: true,
                    kycStatus: result.status || 'pending'
                }));
            }
            
            setShowModal(true);
            setIdNumber('');
            
        } catch (error) {
            
            setError(error.message || 'Failed to verify KYC. Please try again.');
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
                        text={loading ? 'Verifying...' : 'Verify'}
                    />
                </div>
            </form>
            
            {showModal && (
                <Modal
                    onContinue={handleContinue}
                    title='Verification Submitted'
                    message='We will notify you once verification is complete'
                />
            )}
        </div>
    );
}