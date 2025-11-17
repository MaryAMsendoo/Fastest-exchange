import React, { useState, useRef } from 'react';
import FormRow from '../Components/molecules/FormRow';
import Button from '../Components/atoms/Button';
import ArrowUp from '../Components/atoms/ArrowUp';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import Modal from '../Components/atoms/Modal';
import { useVerifyKYC } from '../hooks/useKYC';
import { KYC_DOC_TYPES, validateIdNumber } from '../services/KYCService';
import { useUser } from '../Components/auth/UserContext';
import Loader from '../Components/atoms/Loader';

export default function EnterIdNumber() {
    const params = useParams();
    const [searchParams] = useSearchParams();

    // Get from query parameters first (if coming from updated DocumentType)
    let countryCode = searchParams.get('country');
    let apiDocType = searchParams.get('apiDocType');

    // Get from path params - use the docType parameter
    const docTypeFromPath = params.docType;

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
        surname: '',
        lastName: '',
        documentId: '',
        dateOfBirth: '',
        state: ''
    });

    const [error, setError] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false); // Local loading state
    const submittingRef = useRef(false); // synchronous guard to prevent double submits
    const navigate = useNavigate();

    const { user, setUser } = useUser();
    const { mutate: verifyKYC, loading: hookLoading, error: apiError } = useVerifyKYC();

    // Combined loading state
    const loading = isSubmitting || hookLoading;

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

            // Additional validation for Passport - last name is required
            if (apiDocType === 'PASSPORT' && !formData.lastName.trim()) {
                return 'Last name is required for passport verification';
            }
        } else if (countryCode === 'UG') {
            // Uganda requires all fields
            if (!formData.givenName.trim()) {
                return 'Given name is required';
            }
            if (!formData.surname.trim()) {
                return 'Surname is required';
            }
            if (!formData.idNumber.trim()) {
                return 'NIN is required';
            }
            if (!formData.documentId.trim()) {
                return 'Card Number is required';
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

        // Prevent double submission (e.g., from double-click or form-enter + button click)
        if (submittingRef.current) return;
        submittingRef.current = true;


        if (missingParams) {
            setError('Missing required information. Please go back and select your document type and country.');
            return;
        }

        const validationError = validateForm();
        if (validationError) {
            setError(validationError);
            return;
        }

        setIsSubmitting(true);
        setError('');

        try {
            let kycData = {
                doc_type: apiDocType,
                country: countryCode,
            };

            // Add the appropriate ID field based on document type
            if (apiDocType === 'PASSPORT') {
                kycData.passport_number = formData.idNumber.trim();
                kycData.last_name = formData.lastName.trim();
            } else if (apiDocType === 'PVC') {
                kycData.nin_number = formData.idNumber.trim();
                kycData.voters_id = formData.idNumber.trim();
                if (formData.state.trim()) {
                    kycData.state = formData.state.trim();
                }
            } else {
                kycData.nin_number = formData.idNumber.trim();
            }

            // Add Uganda-specific fields
            if (countryCode === 'UG') {
                kycData.given_name = formData.givenName.trim();
                kycData.surname = formData.surname.trim();
                kycData.document_id = formData.documentId.trim();
                kycData.date_of_birth = formData.dateOfBirth;
            }

            const result = await verifyKYC(kycData, { preventDuplicate: true });

            // Update user context
            if (result && user) {
                setUser(prev => ({
                    ...prev,
                    kyc: {
                        ...prev.kyc,
                        id: result.id,
                        status: result.status || 'pending',
                        doc_type: result.doc_type,
                        doc_number: result.doc_number || result.nin_number || result.voters_id,
                        nin_number: result.nin_number,
                        voters_id: result.voters_id,
                        country: result.country,
                        state: result.state,
                        given_name: result.given_name,
                        surname: result.surname,
                        document_id: result.document_id,
                        date_of_birth: result.date_of_birth,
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
                surname: '',
                documentId: '',
                dateOfBirth: '',
                state: ''
            });

        } catch (error) {
            console.error('KYC verification failed:', error);
            console.error('Error response:', error.response?.data);

            if (error.message.includes('timeout')) {
                setError('Verification is taking longer than expected. Please try again.');
                } else {
                    // Prefer a human-friendly message if it was attached by the request hook
                    // and show a multi-line list of field errors when present.
                    const human = error.humanMessage || error.response?.data?.message;
                    const details = error.humanError || error.response?.data?.detail;

                    if (details && typeof details === 'object') {
                        // Convert details into a readable list. If `_general` exists,
                        // show it first; then show field-specific errors on separate lines.
                        const lines = [];
                        if (details._general) lines.push(details._general);
                        const fieldLines = Object.entries(details)
                            .filter(([k]) => k !== '_general')
                            .map(([k, v]) => `${k.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}: ${v}`);
                        setError([...lines, ...fieldLines].join('\n') || human || 'Verification failed. Please check your information.');
                    } else {
                        setError(human || 'Verification failed. Please check your information.');
                    }
            }
        } finally {
            setIsSubmitting(false);
            submittingRef.current = false;
        }
    };

    const handleContinue = () => {
        setShowModal(false);
        navigate('/dashboard/settings');
        if (typeof window !== 'undefined') {
            window.location.reload();
        }
    };

    const getDocumentLabel = () => {
        return KYC_DOC_TYPES[apiDocType] || 'ID Number';
    };

    const getPlaceholderText = (field) => {
        if (field === 'idNumber') {
            return countryCode === 'NG' ? 'Input ID Number' : 'Input ID Number';
        }

        switch (field) {
            case 'givenName':
                return 'Enter your given name';
            case 'surname':
                return 'Enter your surname';
            case 'lastName':
                return 'Enter your last name';
            case 'documentId':
                return 'Enter your card number';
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
            if (apiDocType === 'PASSPORT') {
                return formData.idNumber.trim() && formData.lastName.trim();
            }
            return formData.idNumber.trim();
        } else if (countryCode === 'UG') {
            return formData.givenName.trim() &&
                formData.surname.trim() &&
                formData.idNumber.trim() &&
                formData.documentId.trim() &&
                formData.dateOfBirth;
        }
        return false;
    };

    const displayError = error || apiError;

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
            <h1 className='text-[#002455] pt-6 md:text-[1.5rem] text-[1.3rem] font-[700]'>
                ID Verification
            </h1>
            <p className='text-[1rem] text-[var(--primary-color)] font-[500] mb-4'>
                {countryCode === 'UG' ? 'Enter your verification details' : `Enter ${getDocumentLabel()}`}
            </p>

            {/* Show Loading component when submitting */}
            {loading && <Loader />}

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
                                    value: formData.surname,
                                    onChange: handleInputChange('surname'),
                                    placeholder: getPlaceholderText('surname'),
                                    disabled: loading
                                }}
                                labelText="Surname"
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
                                labelText="Card Number"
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
                        labelText={countryCode === 'UG' ? 'NIN' : getDocumentLabel()}
                        labelVariant='default'
                        formVariant='standard'
                        inputVariant='default'
                    />

                    {/* Add Last Name field for passport verification */}
                    {(apiDocType === 'PASSPORT') && (
                        <FormRow
                            inputProps={{
                                type: 'text',
                                value: formData.lastName,
                                onChange: handleInputChange('lastName'),
                                placeholder: 'Enter your last name',
                                disabled: loading
                            }}
                            labelText="Last Name"
                            labelVariant='default'
                            formVariant='standard'
                            inputVariant='default'
                        />
                    )}

                    {displayError && (
                        typeof displayError === 'string' && displayError.includes('\n') ?
                        displayError.split('\n').map((line, i) => (
                            <p key={i} className='text-red-600 text-sm mt-1'>{line}</p>
                        )) : (
                            <p className='text-red-600 text-sm mt-1'>{displayError}</p>
                        )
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
                    title='Verification Complete'
                    message='Your ID verification details have been submitted and account has been verified successfully.'
                />
            )}
        </div>
    );
}