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
            'passport': 'PASSPORT',
            'bvn': 'BVN'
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
    const [bvnData, setBvnData] = useState(null);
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

            if (apiDocType === 'BVN') {
                const vErr = validateIdNumber('BVN', formData.idNumber, countryCode);
                if (vErr) return vErr;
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

            /** ---- BVN ---- */
            if (apiDocType === 'BVN') {
                kycData.bvn_number = formData.idNumber.trim();
            }

            /** ---- NIN / PVC / DL ---- */
            if (apiDocType !== 'PASSPORT' && apiDocType !== 'BVN') {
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

            // Store BVN response data for display in modal
            // The BVN data can be in different locations depending on the API response structure
            if (apiDocType === 'BVN') {
                const extractedBvnData = 
                    result?.raw_response?.data ||  // From stored KYC response
                    result?.data?.raw_response?.data ||  // Nested structure
                    result?.data;  // Direct data
                
                if (extractedBvnData) {
                    setBvnData(extractedBvnData);
                }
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
        setBvnData(null);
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
                apiDocType === 'BVN' && bvnData ? (
                    <BVNVerificationModal 
                        bvnData={bvnData} 
                        onContinue={handleContinue} 
                    />
                ) : (
                    <Modal
                        onContinue={handleContinue}
                        title='Verification Complete'
                        message='Your ID verification details have been submitted and account has been verified successfully.'
                    />
                )
            )}
        </div>
    );
}

// BVN Verification Success Modal Component
function BVNVerificationModal({ bvnData, onContinue }) {
    // Handle the base64 image - ensure it has proper data URI prefix
    const getImageSrc = () => {
        if (!bvnData?.base64Image) return null;
        const img = bvnData.base64Image;
        // Check if it already has a data URI prefix
        if (img.startsWith('data:')) return img;
        // Add the JPEG data URI prefix
        return `data:image/jpeg;base64,${img}`;
    };

    const imageSrc = getImageSrc();

    // Format full name with proper capitalization
    const getFullName = () => {
        const parts = [
            bvnData?.title,
            bvnData?.firstName,
            bvnData?.middleName,
            bvnData?.lastName
        ].filter(Boolean);
        
        if (parts.length === 0 && bvnData?.nameOnCard) {
            return bvnData.nameOnCard;
        }
        
        return parts.map(part => 
            part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()
        ).join(' ');
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto shadow-2xl">
                {/* Header */}
                <div className="bg-gradient-to-r from-[#002455] to-[#004080] p-6 rounded-t-2xl text-center">
                    <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-3">
                        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                    <h2 className="text-xl font-bold text-white">BVN Verified Successfully</h2>
                    <p className="text-blue-100 text-sm mt-1">Your identity has been confirmed</p>
                </div>

                {/* Photo Section */}
                {imageSrc && (
                    <div className="flex justify-center -mt-8 relative z-10">
                        <div className="w-24 h-24 rounded-full border-4 border-white shadow-lg overflow-hidden bg-gray-200">
                            <img 
                                src={imageSrc} 
                                alt="Profile" 
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                    e.target.parentElement.style.display = 'none';
                                }}
                            />
                        </div>
                    </div>
                )}

                {/* User Details */}
                <div className={`p-6 space-y-4 ${imageSrc ? '' : 'pt-6'}`}>
                    {/* Name Card */}
                    <div className="bg-gray-50 rounded-xl p-4 text-center">
                        <p className="text-xs text-gray-500 uppercase tracking-wide">Full Name</p>
                        <p className="text-lg font-semibold text-[#002455] mt-1 capitalize">
                            {getFullName()}
                        </p>
                    </div>

                    {/* Info Grid */}
                    <div className="grid grid-cols-2 gap-3">
                        <InfoCard label="BVN" value={bvnData?.bvn || bvnData?.number} icon="🏦" />
                        <InfoCard label="Gender" value={bvnData?.gender} icon="👤" />
                        <InfoCard label="Date of Birth" value={bvnData?.dateOfBirth} icon="📅" />
                        <InfoCard label="Phone" value={bvnData?.phoneNumber1} icon="📱" />
                        <InfoCard label="Marital Status" value={bvnData?.maritalStatus} icon="💍" />
                        <InfoCard label="Nationality" value={bvnData?.nationality} icon="🌍" />
                    </div>

                    {/* Address Section */}
                    {bvnData?.residentialAddress && (
                        <div className="bg-blue-50 rounded-xl p-4">
                            <div className="flex items-start gap-3">
                                <span className="text-lg">📍</span>
                                <div>
                                    <p className="text-xs text-gray-500 uppercase tracking-wide">Address</p>
                                    <p className="text-sm text-gray-700 mt-1">{bvnData.residentialAddress}</p>
                                    {(bvnData?.lgaOfResidence || bvnData?.stateOfResidence) && (
                                        <p className="text-sm text-gray-600">
                                            {[bvnData.lgaOfResidence, bvnData.stateOfResidence].filter(Boolean).join(', ')}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Origin Info */}
                    {(bvnData?.stateOfOrigin || bvnData?.lgaOfOrigin) && (
                        <div className="bg-green-50 rounded-xl p-4">
                            <div className="flex items-start gap-3">
                                <span className="text-lg">🏠</span>
                                <div>
                                    <p className="text-xs text-gray-500 uppercase tracking-wide">State of Origin</p>
                                    <p className="text-sm text-gray-700 mt-1">
                                        {[bvnData.lgaOfOrigin, bvnData.stateOfOrigin].filter(Boolean).join(', ')}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Registration Info */}
                    <div className="flex justify-between text-xs text-gray-500 pt-2 border-t border-gray-100">
                        {bvnData?.registrationDate && <span>Registered: {bvnData.registrationDate}</span>}
                        {bvnData?.levelOfAccount && <span>Level: {bvnData.levelOfAccount?.split(' - ')[0]}</span>}
                    </div>

                    {/* Continue Button */}
                    <button
                        onClick={onContinue}
                        className="w-full bg-[#002455] text-white py-3 px-6 rounded-xl font-semibold hover:bg-[#003366] transition-colors mt-4"
                    >
                        Continue
                    </button>
                </div>
            </div>
        </div>
    );
}

// Info Card Component for BVN Modal
function InfoCard({ label, value, icon }) {
    if (!value) return null;
    return (
        <div className="bg-gray-50 rounded-lg p-3">
            <div className="flex items-center gap-2">
                <span className="text-sm">{icon}</span>
                <div>
                    <p className="text-[10px] text-gray-400 uppercase tracking-wide">{label}</p>
                    <p className="text-sm font-medium text-gray-700 truncate">{value}</p>
                </div>
            </div>
        </div>
    );
}