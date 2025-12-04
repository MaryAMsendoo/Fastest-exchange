import React, { useEffect, useMemo, useRef, useState } from 'react';
import nextIcon from "../assets/greaterthansign.png";
import { NavLink, Outlet } from 'react-router-dom';
import { useUser } from '../Components/auth/UserContext';
import { KYC_DOC_TYPES } from '../services/KYCService';
import { TokenManager } from '../services/api';
import KYCError from '../Components/atoms/KYCError';

const normalizeStatusValue = (value) => {
    if (value === null || value === undefined) {
        return null;
    }

    if (typeof value === 'boolean') {
        return value ? 'verified' : 'unverified';
    }

    if (typeof value === 'number') {
        if (value === 1) return 'verified';
        if (value === 0) return 'unverified';
    }

    if (typeof value === 'string') {
        const sanitized = value
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9\s_-]/g, '')
            .replace(/[\s_]+/g, '-');

        return sanitized || null;
    }

    return null;
};

const canonicalizeStatus = (status) => {
    if (!status) return null;

    const normalized = status.toLowerCase();

    if ([
        'verified',
        'kyc-verified',
        'approved',
        'success',
        'successful',
        'complete',
        'completed',
        'active',
        'true',
        'yes',
        '1',
        'passed',
        'accepted',
    ].includes(normalized)) {
        return 'verified';
    }

    if ([
        'pending',
        'processing',
        'in-progress',
        'in-review',
        'under-review',
        'submitted',
        'awaiting',
        'awaiting-verification',
        'awaiting-review',
        'review',
        'verifying',
        'queued',
        'checking',
        'kyc-pending',
    ].includes(normalized)) {
        return 'pending';
    }

    if ([
        'rejected',
        'failed',
        'declined',
        'denied',
        'error',
        'cancelled',
        'blocked',
    ].includes(normalized)) {
        return 'rejected';
    }

    if ([
        'unverified',
        'not-verified',
        'false',
        'no',
        '0',
        'none',
        'incomplete',
    ].includes(normalized)) {
        return 'unverified';
    }

    return normalized;
};

const formatStatusLabel = (status) => {
    if (!status) return 'Unknown';

    return status
        .split('-')
        .map(part => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');
};

const getBadgeClass = (status) => {
    switch (status) {
        case 'verified':
            return 'bg-green-700 text-white';
        case 'pending':
            return 'bg-yellow-500 text-black';
        case 'rejected':
        case 'unverified':
            return 'bg-red-700 text-white';
        default:
            return 'bg-gray-400 text-white';
    }
};

const resolveStatus = (candidates) => {
    for (const candidate of candidates) {
        const normalized = normalizeStatusValue(candidate);
        if (normalized) {
            return normalized;
        }
    }
    return null;
};

const coerceArray = (input) => {
    if (!input) return [];
    if (Array.isArray(input)) return input;
    if (Array.isArray(input?.results)) return input.results;
    if (Array.isArray(input?.data)) return input.data;
    if (Array.isArray(input?.kyc)) return input.kyc;
    return [];
};

const formatDateTime = (value) => {
    if (!value) return null;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return null;
    return date.toLocaleString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    });
};

const buildKycPhotoUrl = (value) => {
    if (!value || typeof value !== 'string') {
        return null;
    }

    const trimmed = value.trim();
    if (!trimmed) {
        return null;
    }

    if (/^data:image\//i.test(trimmed)) {
        return trimmed;
    }

    if (/^https?:\/\//i.test(trimmed)) {
        return trimmed;
    }

    return `data:image/jpeg;base64,${trimmed}`;
};

const extractKycPhoto = (doc) => {
    if (!doc || typeof doc !== 'object') {
        return null;
    }

    const candidates = [
        doc.photo,
        doc.face_photo,
        doc.image,
        doc.raw?.photo,
        doc.raw?.face_photo,
        doc.raw_response?.photo,
        doc.raw_response?.face_photo,
        doc.raw_response?.image,
        doc.raw_response?.nin_data?.photo,
        doc.raw_response?.selfie,
        doc.raw_response?.selfie?.photo,
    ];

    return candidates.find((value) => typeof value === 'string' && value.trim()) || null;
};

export default function Security() {
    const [notificationsEnabled, setNotificationsEnabled] = useState(false);
    const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
    const [showKycModal, setShowKycModal] = useState(false);
    const fetchTriggeredRef = useRef(false);
    const { user, loading: userLoading, fetchUser } = useUser();
    const kycLoading = false;
    const kycError = null;

    useEffect(() => {
        if (fetchTriggeredRef.current) {
            return;
        }

        if (userLoading) {
            return;
        }

        if (user) {
            fetchTriggeredRef.current = true;
            return;
        }

        const email = typeof TokenManager.getUserEmail === 'function' ? TokenManager.getUserEmail() : null;
        if (!email) {
            return;
        }

        fetchTriggeredRef.current = true;
        fetchUser(email).catch((err) => {
            console.error('Failed to hydrate user in Security page:', err);
            fetchTriggeredRef.current = false;
        });
    }, [user, userLoading, fetchUser]);

    const accountCore = useMemo(() => {
        if (!user) return null;
        if (user.user && typeof user.user === 'object') return user.user;
        return user;
    }, [user]);

    const completedProfile = useMemo(() => {
        if (user?.complete_signup) return user.complete_signup;
        if (accountCore?.complete_signup) return accountCore.complete_signup;
        if (user?.profile) return user.profile;
        return null;
    }, [user, accountCore]);

    console.log('Completed Profile:', completedProfile);

    const profile = useMemo(() => {
        if (completedProfile) return completedProfile;
        return accountCore;
    }, [completedProfile, accountCore]);

    const displayName = useMemo(() => {
        const firstName = profile?.first_name || profile?.firstName;
        const lastName = profile?.last_name || profile?.lastName;
        const combined = [firstName, lastName].filter(Boolean).join(' ');

        if (combined) return combined;
        if (profile?.username) return profile.username;
        if (accountCore?.username) return accountCore.username;
        return 'Not provided';
    }, [profile, accountCore]);

    const emailAddress = useMemo(() => {
        return (
            user?.email ||
            completedProfile?.email ||
            accountCore?.email ||
            profile?.email ||
            accountCore?.user_email ||
            'Not provided'
        );
    }, [user, completedProfile, accountCore, profile]);

    const phoneNumber = useMemo(() => {
        return (
            completedProfile?.phone_number ||
            profile?.phone_number ||
            accountCore?.phone_number ||
            profile?.phone ||
            user?.phone_number ||
            'Not provided'
        );
    }, [profile, accountCore, user, completedProfile]);

    const country = useMemo(() => {
        return (
            completedProfile?.country ||
            profile?.country ||
            accountCore?.country ||
            'Not provided'
        );
    }, [profile, accountCore, completedProfile]);

    const kycDocuments = useMemo(() => {
        const docs = [];
        const append = (records) => {
            coerceArray(records).forEach((entry) => {
                if (entry && typeof entry === 'object') {
                    docs.push(entry);
                }
            });
        };

        append(user?.kyc);
        append(user?.user?.kyc);
        append(accountCore?.kyc);

        if (docs.length <= 1) {
            return docs;
        }

        const seen = new Map();
        docs.forEach((doc) => {
            const key = `${doc.doc_type || ''}-${doc.doc_number || doc.nin_number || doc.voters_id || ''}`;
            if (!seen.has(key)) {
                seen.set(key, doc);
            }
        });
        return Array.from(seen.values());
    }, [user, accountCore]);

    const rawKycStatus = useMemo(() => resolveStatus([
        accountCore?.kycStatus,
        accountCore?.kyc_status,
        accountCore?.kyc?.status,
        user?.kycStatus,
        user?.kyc_status,
        user?.kyc?.status,
        ...(coerceArray(user?.kyc).map(doc => doc?.status)),
        ...(kycDocuments.map(doc => doc?.status)),
    ]), [accountCore, user, kycDocuments]);

    const canonicalKycStatus = useMemo(() => {
        if (kycLoading) return null;

        const resolved = canonicalizeStatus(rawKycStatus);
        if (resolved) return resolved;

        if (kycDocuments.length > 0) return 'pending';

        if (accountCore) return 'unverified';

        return null;
    }, [rawKycStatus, kycDocuments, accountCore, kycLoading]);

    const kycStatusLabel = useMemo(() => {
        if (kycLoading) return 'Loading...';
        if (kycError) return 'Unavailable';
        if (canonicalKycStatus === 'verified') return 'Verified';
        return 'Unavailable';
    }, [canonicalKycStatus, kycLoading, kycError]);

    const kycBadgeClass = useMemo(() => {
        if (kycLoading) return 'bg-gray-300 text-gray-700';
        if (kycError) return 'bg-gray-400 text-white';
        if (canonicalKycStatus === 'verified') {
            return getBadgeClass('verified');
        }
        return 'bg-gray-400 text-white';
    }, [canonicalKycStatus, kycLoading, kycError]);

    const emailStatus = useMemo(() => resolveStatus([
        accountCore?.is_email_verified,
        accountCore?.email_verified,
        accountCore?.emailVerified,
        accountCore?.email_status,
        accountCore?.isEmailVerified,
        profile?.is_email_verified,
        user?.is_email_verified,
        user?.email_status,
        user?.emailVerified,
        user?.user?.is_email_verified,
    ]), [accountCore, profile, user]);

    const canonicalEmailStatus = useMemo(() => {
        if (userLoading) return null;

        const resolved = canonicalizeStatus(emailStatus);
        if (resolved) return resolved;

        if (emailAddress && emailAddress !== 'Not provided') {
            return 'pending';
        }

        return null;
    }, [emailStatus, emailAddress, userLoading]);

    const emailStatusLabel = useMemo(() => {
        if (userLoading) return 'Loading...';
        const labelSource = canonicalEmailStatus;
        return formatStatusLabel(labelSource);
    }, [canonicalEmailStatus, userLoading]);

    const emailBadgeClass = useMemo(() => {
        if (userLoading) return 'bg-gray-300 text-gray-700';
        return getBadgeClass(canonicalEmailStatus);
    }, [canonicalEmailStatus, userLoading]);

    const kycDocType = useMemo(() => {
        const docTypeCandidate = [
            accountCore?.kyc?.doc_type,
            accountCore?.kyc_doc_type,
            ...(coerceArray(user?.kyc).map(doc => doc?.doc_type)),
            ...(kycDocuments.map(doc => doc?.doc_type)),
        ].find(Boolean);

        if (!docTypeCandidate) return null;

        const upper = typeof docTypeCandidate === 'string' ? docTypeCandidate.toUpperCase() : docTypeCandidate;
        return KYC_DOC_TYPES[upper] || KYC_DOC_TYPES[docTypeCandidate] || docTypeCandidate;
    }, [accountCore, user, kycDocuments]);

    const kycMeta = useMemo(() => {
        if (!kycDocuments.length) return [];
        return kycDocuments.map((doc, index) => {
            const status = canonicalizeStatus(normalizeStatusValue(doc.status));
            const photoRaw = extractKycPhoto(doc);
            const ninValue =
                doc.nin_number ||
                doc.doc_number ||
                doc.voters_id ||
                doc.raw?.nin_number ||
                doc.raw_response?.nin_number ||
                doc.raw_response?.nin_data?.nin ||
                doc.voters_id ||
                doc.drivers_license ||
                null;
            return {
                id: doc.id || `${doc.doc_type || 'DOC'}-${index}`,
                docType: doc.doc_type,
                docTypeLabel: KYC_DOC_TYPES[(doc.doc_type || '').toUpperCase()] || doc.doc_type || 'Document',
                docNumber: ninValue || doc.raw_response?.data.currentPassportNumber || doc.raw_response?.data.number || 'Not provided',
                ninNumber: ninValue,
                statusLabel: formatStatusLabel(status || doc.status || 'unknown'),
                statusClass: getBadgeClass(status || canonicalizeStatus(normalizeStatusValue(doc.status))),
                submittedAt: formatDateTime(doc.submitted_at || doc.created_at),
                verifiedAt: formatDateTime(doc.verified_at || doc.updated_at),
                photoUrl: buildKycPhotoUrl(photoRaw) || buildKycPhotoUrl(doc.raw_response?.data.base64Image),
                raw: doc,
            };
        });
    }, [kycDocuments]);
    console.log('KYC Meta:', kycMeta);
    return (
        <div className='pr-'>
            <div>
                <h2 className='text-[1.5rem] font-[600] pt-2 mb-4 text-[var(--primary-color)]'>Security Settings</h2>
            </div>

            {userLoading ? (
                <div className='px-4 py-4 text-sm text-gray-500'>Loading account details...</div>
            ) : accountCore ? (
                <div className='px-4 py-5 mb-6 bg-white border border-[#EFEFEF] rounded-lg shadow-sm'>
                    <div className='flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between'>
                        <div>
                            <p className='text-xs font-semibold uppercase tracking-wide text-gray-500'>Signed in as</p>
                            <p className='text-lg font-semibold text-[var(--primary-color)]'>{displayName}</p>
                            <p className='text-sm text-gray-600'>{emailAddress}</p>
                        </div>
                        <div className='flex flex-col gap-2 text-sm text-gray-600'>
                            <span><span className='font-semibold text-[var(--primary-color)]'>Phone:</span> {phoneNumber}</span>
                            <span><span className='font-semibold text-[var(--primary-color)]'>Country:</span> {country}</span>
                            <span>
                                <span className='font-semibold text-[var(--primary-color)]'>KYC Status:</span>{' '}
                                {kycLoading ? 'Loading...' : kycError ? 'Unavailable' : formatStatusLabel(rawKycStatus || canonicalKycStatus)}
                            </span>
                        </div>
                    </div>
                </div>
            ) : (
                <div className='px-4 py-4 text-sm text-gray-500'>User data is unavailable. Please refresh the page.</div>
            )}

            {/* settings */}
            <div className='text-[.9rem] px-4 text-gray-600 font-[600]'>

                <NavLink to=''
                    className='py-5 relative border-b border-[#EFEFEF] flex justify-between cursor-pointer'
                >
                    <p>Email Verification</p>
                    <span><img src={nextIcon} alt="open for option" /></span>
                    <span className={`px-5 absolute right-6 top-4 py-1 text-[.6rem] rounded-[20px] items-center ${emailBadgeClass}`}>
                        {emailStatusLabel}
                    </span>
                </NavLink>

                <NavLink to='ID'
                    onClick={(event) => {
                        if (canonicalKycStatus === 'verified' && kycMeta.length > 0) {
                            event.preventDefault();
                            setShowKycModal(true);
                        }
                    }}
                    className='py-5 border-b border-[#EFEFEF] relative flex justify-between cursor-pointer'
                >
                    <p>{kycDocType ? `ID Document (${kycDocType})` : 'ID Document'}</p>
                    <span><img src={nextIcon} alt="open for option" /></span>
                    <span className={`px-5 absolute right-6 top-4 py-1 text-[.6rem] rounded-[20px] items-center ${kycBadgeClass}`}>
                        {kycStatusLabel}
                    </span>
                </NavLink>

                <div className='py-5 border-b border-[#EFEFEF] flex justify-between items-center'>
                    <p>Allow Notifications</p>
                    <button
                        onClick={() => setNotificationsEnabled(!notificationsEnabled)}
                        className={`relative inline-flex h-5 w-11 items-center rounded-full cursor-pointer transition-colors focus:outline-none ${notificationsEnabled ? 'bg-green-700' : 'bg-gray-200'}`}
                    >
                        <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${notificationsEnabled ? 'translate-x-6' : 'translate-x-1'}`}
                        />
                    </button>
                </div>

                <div className='py-5 border-b border-[#EFEFEF] flex justify-between items-center'>
                    <p>Two Factor Authentication</p>
                    <button
                        onClick={() => setTwoFactorEnabled(!twoFactorEnabled)}
                        className={`relative inline-flex h-5 w-11 items-center rounded-full cursor-pointer transition-colors focus:outline-none ${twoFactorEnabled ? 'bg-green-700' : 'bg-gray-200'}`}
                    >
                        <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${twoFactorEnabled ? 'translate-x-6' : 'translate-x-1'}`}
                        />
                    </button>
                </div>

                <NavLink to='reset-pin'
                    className='py-5 border-b border-[#EFEFEF] flex justify-between cursor-pointer'>
                    <p>Change Fastest Pin</p>
                    <span><img src={nextIcon} alt="open for option" /></span>
                </NavLink>

                <NavLink to='password-reset'
                    className='py-5 border-b border-[#EFEFEF] flex justify-between cursor-pointer'
                >
                    <p>Password Reset</p>
                    <span><img src={nextIcon} alt="open for option" /></span>
                </NavLink>
            </div>

            {showKycModal && (
                <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4' role='dialog' aria-modal='true'>
                    <div className='relative w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl'>
                        <button
                            type='button'
                            onClick={() => setShowKycModal(false)}
                            className='absolute top-3 right-3 rounded-full p-2 text-gray-500 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--primary-color)]'
                            aria-label='Close verified documents modal'
                        >
                            ×
                        </button>
                        <h3 className='text-lg font-semibold text-[var(--primary-color)] mb-4'>Verified Documents</h3>
                        <div className='space-y-4 text-sm text-gray-700 max-h-[60vh] overflow-y-auto pr-1'>
                            {kycMeta.length > 0 ? kycMeta.map((doc) => (
                                <div key={doc.id} className='border border-[#E5E7EB] rounded-md p-4 flex flex-col gap-2'>
                                    <div className='flex flex-wrap items-center justify-between gap-2'>
                                        <span className='font-semibold'>{doc.docTypeLabel}</span>
                                        <span className={`px-3 py-1 text-[.65rem] rounded-full ${doc.statusClass}`}>
                                            {doc.statusLabel}
                                        </span>
                                    </div>
                                    <div className='grid gap-1 md:grid-cols-2 md:gap-2'>
                                        <span>
                                            <span className='font-semibold text-[var(--primary-color)]'>Number:</span> {doc.docNumber}
                                        </span>
                                        {doc.ninNumber && (
                                            <span>
                                                <span className='font-semibold text-[var(--primary-color)]'>NIN:</span> {doc.ninNumber}
                                            </span>
                                        )}
                                        {doc.submittedAt && (
                                            <span>
                                                <span className='font-semibold text-[var(--primary-color)]'>Submitted:</span> {doc.submittedAt}
                                            </span>
                                        )}
                                        {doc.verifiedAt && (
                                            <span>
                                                <span className='font-semibold text-[var(--primary-color)]'>Verified:</span> {doc.verifiedAt}
                                            </span>
                                        )}
                                    </div>
                                    {doc.photoUrl && (
                                        <div className='mt-3 rounded-md border border-[#E5E7EB] bg-gray-50 p-2'>
                                            <span className='block text-xs font-semibold text-[var(--primary-color)] mb-2'>Photo</span>
                                            <img
                                                src={doc.photoUrl}
                                                alt={`${doc.docTypeLabel} photo`}
                                                className='mx-auto max-h-40 rounded-md object-contain'
                                            />
                                        </div>
                                    )}
                                    {/* Show provider error details when verification provider returned a failure */}
                                    {doc.raw && doc.raw.raw_response && doc.raw.raw_response.status === false && (
                                        <div className='mt-3'>
                                            <KYCError
                                                response={doc.raw.raw_response}
                                                onRetry={() => fetchUser(emailAddress)}
                                                supportEmail={'support@fastest-exchange.com'}
                                            />
                                        </div>
                                    )}
                                </div>
                            )) : (
                                <p className='text-gray-600'>No verified documents available.</p>
                            )}
                        </div>
                        <div className='mt-6 flex justify-end'>
                            <button
                                type='button'
                                onClick={() => setShowKycModal(false)}
                                className='rounded-md bg-[var(--primary-color)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--primary-color)]/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--primary-color)]'
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* This is where nested routes will render */}
            <Outlet />
        </div>
    );
}