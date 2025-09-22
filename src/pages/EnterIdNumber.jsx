import React, { useState } from 'react';
import FormRow from '../Components/molecules/FormRow';
import Button from '../Components/atoms/Button';
import ArrowUp from '../Components/atoms/ArrowUp';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import Modal from '../Components/atoms/Modal';
import { useVerifyKYC } from '../hooks/useKYC';
import { KYC_DOC_TYPES, validateIdNumber } from '../services/KYCService';
import { useUser } from '../Components/auth/UserContext';
import { TokenManager } from '../services/api';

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

    // Form state - different fields for different countries
    const [formData, setFormData] = useState({
        idNumber: '',
        givenName: '',
        documentId: '',
        dateOfBirth: '',
        state: '' // Add state field for PVC verification
    });

    const [error, setError] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const { user, setUser } = useUser();

    // Nigerian states for PVC verification
    const nigerianStates = [
        'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno',
        'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT', 'Gombe',
        'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara',
        'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau',
        'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara'
    ];

    // Check if we have required parameters
    const missingParams = !countryCode || !apiDocType;

    const handleInputChange = (field) => (e) => {
        const value = e.target.value;
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));

        if (error) {
            setError('');
        }
    };

    const validateForm = () => {
        if (countryCode === 'NG') {
            const validationError = validateIdNumber(apiDocType, formData.idNumber, countryCode);
            if (validationError) {
                return validationError;
            }
            
            // Additional validation for PVC - state is required
            if (apiDocType === 'PVC' && !formData.state.trim()) {
                return 'State is required for PVC verification';
            }
        } else if (countryCode === 'UG') {
            if (!formData.givenName.trim()) {
                return 'Given name is required';
            }
            if (!formData.idNumber.trim()) {
                return 'ID Number is required';
            }
            if (!formData.documentId.trim()) {
                return 'Document ID is required';
            }
            if (!formData.dateOfBirth) {
                return 'Date of birth is required';
            }

            const validationError = validateIdNumber(apiDocType, formData.idNumber, countryCode);
            if (validationError) {
                return validationError;
            }
        }

        return null;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        e.stopPropagation();

        console.log('=== FORM SUBMISSION STARTED ===');
        console.log('Form data:', formData);

        if (missingParams) {
            setError('Missing required information. Please go back and select your document type and country.');
            return;
        }

        const validationError = validateForm();
        if (validationError) {
            setError(validationError);
            return;
        }

        setLoading(true);
        setError('');

        try {
            const kycData = {
                doc_type: apiDocType,
                country: countryCode,
                voters_id: formData.idNumber.trim(),
            };

            // Add Uganda-specific fields
            if (countryCode === 'UG') {
                kycData.given_name = formData.givenName.trim();
                kycData.document_id = formData.documentId.trim();
                kycData.date_of_birth = formData.dateOfBirth;
            }

            // Add state field for PVC verification
            if (apiDocType === 'PVC' && formData.state.trim()) {
                kycData.state = formData.state.trim();
            }

            // Include doc_number for backward compatibility
            kycData.doc_number = formData.idNumber.trim();

            console.log('=== SENDING KYC DATA ===');
            console.log('Payload:', kycData);
            
            const response = await fetch('http://192.168.68.55:8000/api/kyc/verify', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${TokenManager.getAccessToken()}`
                },
                body: JSON.stringify(kycData),
                credentials: 'include'
            });

            console.log('=== RESPONSE RECEIVED ===');
            console.log('Status:', response.status);

            const responseText = await response.text();
            console.log('Response text:', responseText);

            let result;
            try {
                result = JSON.parse(responseText);
                console.log('Parsed JSON result:', result);
            } catch (parseError) {
                console.error('Failed to parse JSON:', parseError);
                throw new Error(`Invalid JSON response: ${responseText}`);
            }

            if (!response.ok) {
                console.error('Server error details:', result);
                let errorMessage = `Server error (${response.status}): `;
                
                if (result) {
                    if (result.detail) {
                        errorMessage += result.detail;
                    } else if (result.message) {
                        errorMessage += result.message;
                    } else if (typeof result === 'object') {
                        errorMessage += JSON.stringify(result);
                    } else {
                        errorMessage += 'Unknown error';
                    }
                }
                throw new Error(errorMessage);
            }

            console.log('KYC verification successful:', result);

            // Update user context
            if (result && user) {
                setUser(prev => ({
                    ...prev,
                    kyc: {
                        ...prev.kyc,
                        id: result.id,
                        status: result.status || 'pending',
                        doc_type: result.doc_type,
                        doc_number: result.doc_number || result.voters_id,
                        voters_id: result.voters_id,
                        country: result.country,
                        state: result.state, // Store state if provided
                        submitted_at: result.created_at || result.submitted_at || new Date().toISOString(),
                        verification_id: result.verification_id,
                    },
                    hasSubmittedKYC: true,
                    kycStatus: result.status || 'pending'
                }));
            }

            setShowModal(true);
            setFormData({
                idNumber: '',
                givenName: '',
                documentId: '',
                dateOfBirth: '',
                state: ''
            });

        } catch (error) {
            console.error('KYC verification failed:', error);
            setError(error.message || 'Failed to verify KYC. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleContinue = () => {
        setShowModal(false);
        navigate('/dashboard/settings');
    };

    const getDocumentLabel = () => {
        return KYC_DOC_TYPES[apiDocType] || 'ID Number';
    };

    const getPlaceholderText = (field) => {
        if (field === 'idNumber') {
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
        }

        switch (field) {
            case 'givenName':
                return 'Enter your given name';
            case 'documentId':
                return 'Enter document ID';
            case 'dateOfBirth':
                return '';
            case 'state':
                return 'Select your state';
            default:
                return '';
        }
    };

    const isFormValid = () => {
        if (countryCode === 'NG') {
            if (apiDocType === 'PVC') {
                return formData.idNumber.trim() && formData.state.trim();
            }
            return formData.idNumber.trim();
        } else if (countryCode === 'UG') {
            return formData.givenName.trim() &&
                formData.idNumber.trim() &&
                formData.documentId.trim() &&
                formData.dateOfBirth;
        }
        return false;
    };

    const displayError = error;

    if (missingParams) {
        return (
            <div className='py-[2%] px-4'>
                <h1 className='text-[#002455] md:text-[1.5rem] text-[1.3rem] font-[700]'>
                    ID Verification
                </h1>
                <div className='bg-red-50 border border-red-200 rounded-lg p-4 my-4'>
                    <p className='text-red-700 mb-4'>
                        Missing required information. Please select your document type and country first.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className='py-[2%] px-4'>
            <h1 className='text-[#002455] md:text-[1.5rem] text-[1.3rem] font-[700]'>
                ID Verification
            </h1>
            <p className='text-[1rem] text-[var(--primary-color)] font-[500] mb-4'>
                {countryCode === 'UG' ? 'Enter your verification details' : `Enter ${getDocumentLabel()}`}
            </p>

            <form onSubmit={handleSubmit}>
                <div className='w-sm space-y-4'>
                    {/* Uganda-specific fields */}
                    {countryCode === 'UG' && (
                        <>
                            <FormRow
                                inputProps={{
                                    type: 'text',
                                    value: formData.givenName,
                                    onChange: handleInputChange('givenName'),
                                    placeholder: getPlaceholderText('givenName'),
                                    disabled: loading
                                }}
                                labelText="Given Name"
                                labelVariant='default'
                                formVariant='standard'
                                inputVariant='default'
                            />

                            <FormRow
                                inputProps={{
                                    type: 'text',
                                    value: formData.documentId,
                                    onChange: handleInputChange('documentId'),
                                    placeholder: getPlaceholderText('documentId'),
                                    disabled: loading
                                }}
                                labelText="Document ID"
                                labelVariant='default'
                                formVariant='standard'
                                inputVariant='default'
                            />

                            <FormRow
                                inputProps={{
                                    type: 'date',
                                    value: formData.dateOfBirth,
                                    onChange: handleInputChange('dateOfBirth'),
                                    disabled: loading
                                }}
                                labelText="Date of Birth"
                                labelVariant='default'
                                formVariant='standard'
                                inputVariant='default'
                            />
                        </>
                    )}

                    {/* State field for Nigerian PVC */}
                    {countryCode === 'NG' && apiDocType === 'PVC' && (
                        <FormRow
                            inputProps={{
                                as: 'select',
                                value: formData.state,
                                onChange: handleInputChange('state'),
                                disabled: loading
                            }}
                            labelText="State"
                            labelVariant='default'
                            formVariant='standard'
                            inputVariant='default'
                        >
                            <option value="">Select your state</option>
                            {nigerianStates.map(state => (
                                <option key={state} value={state}>
                                    {state}
                                </option>
                            ))}
                        </FormRow>
                    )}

                    {/* Common ID field for both countries */}
                    <FormRow
                        inputProps={{
                            type: 'text',
                            value: formData.idNumber,
                            onChange: handleInputChange('idNumber'),
                            placeholder: getPlaceholderText('idNumber'),
                            disabled: loading
                        }}
                        labelText={countryCode === 'UG' ? 'ID Number' : getDocumentLabel()}
                        labelVariant='default'
                        formVariant='standard'
                        inputVariant='default'
                    />

                    {displayError && (
                        <p className='text-red-600 text-sm mt-1'>{displayError}</p>
                    )}
                </div>

                <div className='flex gap-4 mt-6'>
                    <div className='md:w-[30%] w-[40%]'>
                        <Button
                            type="submit"
                            className='w-full'
                            image={<ArrowUp />}
                            disabled={loading || !isFormValid()}
                            label={loading ? 'Verifying...' : 'Verify'}
                        />
                    </div>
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