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

    // Accept either a 2-letter country code or a full country name in the
    // `country` query param. Map common full names to their ISO codes.
    const rawCountryParam = searchParams.get('country');
    const countryNameToCode = {
        nigeria: 'NG',
        uganda: 'UG',
        ghana: 'GH',
        kenya: 'KE',
        "southafrica": 'ZA',
        zambia: 'ZM',
        rwanda: 'RW'
    };

    const getCountryCode = val => {
        if (!val) return 'NG';
        const trimmed = String(val).trim();
        if (trimmed.length === 2) return trimmed.toUpperCase();
        const key = trimmed.toLowerCase().replace(/[^a-z]/g, '');
        return countryNameToCode[key] || 'NG';
    };

    let countryCode = getCountryCode(rawCountryParam);
    let apiDocType = searchParams.get('apiDocType');

    const docTypeFromPath = params.docType;
    if (!apiDocType && docTypeFromPath) {
        const map = {
            'voter-id': 'PVC',
            'national-id': 'NIN',
            'drivers-license': 'DL',
            'passport': 'PASSPORT'
        };
        apiDocType = map[docTypeFromPath] || 'PVC';
    }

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
    const [isSubmitting, setIsSubmitting] = useState(false);
    const submittingRef = useRef(false);
    const navigate = useNavigate();
    const { user, setUser } = useUser();
    const { mutate: verifyKYC, loading: hookLoading, error: apiError } = useVerifyKYC();
    const loading = isSubmitting || hookLoading;

    const missingParams = !countryCode || !apiDocType;

    const nigerianStates = [
        'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno',
        'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT', 'Gombe', 'Imo',
        'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa',
        'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto', 'Taraba',
        'Yobe', 'Zamfara'
    ];

    const handleInputChange = field => e => {
        setFormData(prev => ({ ...prev, [field]: e.target.value }));
        if (error) setError('');
    };

    /** -----------------------------
     *   FIXED VALIDATION FOR PASSPORT
     * ----------------------------*/
    const validateForm = () => {
        if (countryCode === 'NG') {
            if (apiDocType === 'PASSPORT') {
                if (!formData.idNumber.trim()) return 'Passport number is required';
                if (!formData.lastName.trim()) return 'Last name is required';
                if (!formData.dateOfBirth.trim()) return 'Date of birth is required';
                return null;
            }

            const vErr = validateIdNumber(apiDocType, formData.idNumber, countryCode);
            if (vErr) return vErr;

            if (apiDocType === 'PVC' && !formData.state.trim()) {
                return 'State is required for PVC verification';
            }
        }

        if (countryCode === 'UG') {
            if (!formData.givenName.trim()) return 'Given name is required';
            if (!formData.surname.trim()) return 'Surname is required';
            if (!formData.idNumber.trim()) return 'NIN is required';
            if (!formData.documentId.trim()) return 'Card Number is required';
            if (!formData.dateOfBirth) return 'Date of birth is required';

            const vErr = validateIdNumber(apiDocType, formData.idNumber, countryCode);
            if (vErr) return vErr;
        }

        return null;
    };


    /** -------------------------
     *   FIXED SUBMIT HANDLER
     * -------------------------*/
    const handleSubmit = async e => {
        e.preventDefault();
        if (submittingRef.current) return;
        submittingRef.current = true;

        if (missingParams) {
            setError('Missing required information.');
            submittingRef.current = false;
            setIsSubmitting(false);
            return;
        }

        const validationError = validateForm();
        if (validationError) {
            setError(validationError);
            submittingRef.current = false;
            return;
        }

        setIsSubmitting(true);
        setError('');

        try {
            const kycData = {
                doc_type: apiDocType,
                country: countryCode
            };

            /** ---- CORRECT PAYLOAD FOR PASSPORT ---- */
            if (apiDocType === 'PASSPORT') {
                kycData.passport_number = formData.idNumber.trim();
                kycData.last_name = formData.lastName.trim();
                // Provide both keys to satisfy different API expectations
                const dobValue = formData.dateOfBirth ? String(formData.dateOfBirth).trim() : '';
                if (dobValue) {
                    kycData.dob = dobValue;
                    kycData.date_of_birth = dobValue;
                }
            }

            /** ---- NIN / PVC / DL ---- */
            if (apiDocType !== 'PASSPORT') {
                kycData.nin_number = formData.idNumber.trim();
            }

            /** ---- PVC STATE ---- */
            if (apiDocType === 'PVC' && formData.state.trim()) {
                kycData.state = formData.state.trim();
            }

            /** ---- UGANDA FIELDS ---- */
            if (countryCode === 'UG') {
                kycData.given_name = formData.givenName.trim();
                kycData.surname = formData.surname.trim();
                kycData.document_id = formData.documentId.trim();
                const dobValue = formData.dateOfBirth ? String(formData.dateOfBirth).trim() : '';
                if (dobValue) {
                    // Some endpoints validate against `date_of_birth`, others expect `dob`.
                    kycData.date_of_birth = dobValue;
                    kycData.dob = dobValue;
                }
            }

            const result = await verifyKYC(kycData, { preventDuplicate: true });

            if (result && user) {
                setUser(prev => ({
                    ...prev,
                    kyc: { ...result },
                    hasSubmittedKYC: true,
                    kycStatus: result.status || 'pending'
                }));
            }

            setShowModal(true);
            setFormData({
                idNumber: '',
                givenName: '',
                surname: '',
                lastName: '',
                documentId: '',
                dateOfBirth: '',
                state: ''
            });
        } catch (err) {
            console.error(err);

            const message =
                err.humanMessage ||
                err.response?.data?.message ||
                err.response?.data?.errors ||
                err.response?.data?.detail ||
                'Verification failed. Please check your information.';

            if (typeof message === 'object') {
                const lines = Object.entries(message).map(([k, v]) => `${k}: ${v}`);
                setError(lines.join('\n'));
            } else {
                setError(message);
            }
        } finally {
            setIsSubmitting(false);
            submittingRef.current = false;
        }
    };

    const handleContinue = () => {
        setShowModal(false);
        navigate('/dashboard/settings');
    };

    const getDocumentLabel = () =>
        KYC_DOC_TYPES[apiDocType] || 'ID Number';

    const getPlaceholderText = field => {
        const placeholders = {
            givenName: 'Enter your given name',
            surname: 'Enter your surname',
            lastName: 'Enter your last name',
            documentId: 'Enter your card number',
            state: 'Select your state'
        };
        return placeholders[field] || 'Input ID Number';
    };

    const displayError = error || apiError;

    if (missingParams) {
        return (
            <div className='py-[2%] px-4'>
                <h1 className='text-[#002455] md:text-[1.5rem] text-[1.3rem] font-[700]'>
                    ID Verification
                </h1>
                <div className='bg-red-50 border border-red-200 rounded-lg p-4 my-4'>
                    <p className='text-red-700'>
                        Missing required information. Please select your document type and country first.
                    </p>
                </div>
                <Button
                    label="Go Back"
                    onClick={() => navigate(-1)}
                    className="w-full md:w-auto mt-4"
                />
            </div>
        );
    }

    return (
        <div className='py-[2%] px-4'>
            <h1 className='text-[#002455] pt-6 md:text-[1.5rem] text-[1.3rem] font-[700]'>
                ID Verification
            </h1>
            <p className='text-[1rem] text-[var(--primary-color)] font-[500] mb-4'>
                {countryCode === 'UG'
                    ? 'Enter your verification details'
                    : `Enter ${getDocumentLabel()}`}
            </p>

            {loading && <Loader />}

            <form onSubmit={handleSubmit}>
                <div className='w-sm space-y-4'>
                    {/* UGANDA FIELDS */}
                    {countryCode === 'UG' && (
                        <>
                            <FormRow labelText="Given Name" formVariant="standard" inputProps={{
                                type: 'text', value: formData.givenName,
                                onChange: handleInputChange('givenName'),
                                disabled: loading, placeholder: getPlaceholderText('givenName')
                            }} />

                            <FormRow labelText="Surname" formVariant="standard" inputProps={{
                                type: 'text', value: formData.surname,
                                onChange: handleInputChange('surname'),
                                disabled: loading, placeholder: getPlaceholderText('surname')
                            }} />

                            <FormRow labelText="Card Number" formVariant="standard" inputProps={{
                                type: 'text', value: formData.documentId,
                                onChange: handleInputChange('documentId'),
                                disabled: loading, placeholder: getPlaceholderText('documentId')
                            }} />

                            <FormRow labelText="Date of Birth" formVariant="standard" inputProps={{
                                type: 'date', value: formData.dateOfBirth,
                                onChange: handleInputChange('dateOfBirth'),
                                disabled: loading
                            }} />
                        </>
                    )}

                    {/* PVC STATE FIELD */}
                    {countryCode === 'NG' && apiDocType === 'PVC' && (
                        <FormRow labelText="State" formVariant="standard" inputProps={{
                            as: 'select', value: formData.state,
                            onChange: handleInputChange('state'),
                            disabled: loading
                        }}>
                            <option value="">Select your state</option>
                            {nigerianStates.map(s => (
                                <option key={s} value={s}>{s}</option>
                            ))}
                        </FormRow>
                    )}

                    {/* COMMON ID FIELD */}
                    <FormRow labelText={countryCode === 'UG' ? 'NIN' : getDocumentLabel()}
                        formVariant="standard"
                        inputProps={{
                            type: 'text',
                            value: formData.idNumber,
                            onChange: handleInputChange('idNumber'),
                            disabled: loading,
                            placeholder: getPlaceholderText('idNumber')
                        }}
                    />

                    {/* PASSPORT EXTRA FIELDS */}
                    {apiDocType === 'PASSPORT' && (
                        <>
                            <FormRow labelText="Last Name" formVariant="standard" inputProps={{
                                type: 'text',
                                value: formData.lastName,
                                onChange: handleInputChange('lastName'),
                                disabled: loading,
                                placeholder: 'Enter your last name'
                            }} />

                            <FormRow labelText="Date of Birth" formVariant="standard" inputProps={{
                                type: 'date',
                                value: formData.dateOfBirth,
                                onChange: handleInputChange('dateOfBirth'),
                                disabled: loading
                            }} />
                        </>
                    )}

                    {/* ERROR DISPLAY */}
                    {displayError && (
                        typeof displayError === 'string' && displayError.includes('\n') ?
                            displayError.split('\n').map((line, i) => (
                                <p key={i} className='text-red-600 text-sm'>{line}</p>
                            )) : (
                                <p className='text-red-600 text-sm'>{displayError}</p>
                            )
                    )}
                </div>

                <div className='flex gap-4 mt-6'>
                    <div className='w-full'>
                        <Button
                            type="submit"
                            className='w-full'
                            image={<ArrowUp />}
                            disabled={loading}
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