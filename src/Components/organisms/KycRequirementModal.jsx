import React, { useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useUser } from '../auth/UserContext';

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

const formatStatusLabel = (status) => {
    if (!status) return 'Unknown';

    return status
        .split('-')
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');
};

const useDerivedKycStatus = (user) => {
    return useMemo(() => {
        if (!user) return null;

        const accountCore = user.user && typeof user.user === 'object' ? user.user : user;

        const kycDocuments = [
            ...coerceArray(user?.kyc),
            ...coerceArray(user?.user?.kyc),
            ...coerceArray(accountCore?.kyc),
        ];

        const statusCandidate = resolveStatus([
            accountCore?.kycStatus,
            accountCore?.kyc_status,
            accountCore?.kyc?.status,
            user?.kycStatus,
            user?.kyc_status,
            user?.kyc?.status,
            ...kycDocuments.map((doc) => doc?.status),
        ]);

        const canonical = canonicalizeStatus(statusCandidate);
        if (canonical) {
            return canonical;
        }

        if (kycDocuments.length > 0) {
            return 'pending';
        }

        return 'unverified';
    }, [user]);
};

const KycRequirementModal = () => {
    const { user, loading } = useUser();
    const location = useLocation();
    const navigate = useNavigate();

    const derivedStatus = useDerivedKycStatus(user);

    const shouldBlock = useMemo(() => {
        if (loading) return false;
        if (!user) return false;

        const onKycRoute = location.pathname.toLowerCase().includes('/dashboard/settings/security/id');
        if (onKycRoute) return false;

        return derivedStatus !== 'verified';
    }, [loading, user, location.pathname, derivedStatus]);

    const statusLabel = useMemo(() => formatStatusLabel(derivedStatus), [derivedStatus]);

    useEffect(() => {
        if (!shouldBlock) return;
        if (typeof document === 'undefined') return;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, [shouldBlock]);

    if (!shouldBlock) {
        return null;
    }

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-[#0F172A]/60 backdrop-blur-sm px-6" role="dialog" aria-modal="true" aria-labelledby="kyc-enforcement-heading">
            <div className="w-full max-w-[420px] rounded-2xl bg-white px-6 py-10 text-center shadow-2xl md:px-10">
                <div className="mx-auto flex h-[72px] w-[72px] items-center justify-center rounded-full border border-[#F9731626] bg-[#FFF4ED]">
                    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                        <path d="M16 29.3333C23.3638 29.3333 29.3333 23.3638 29.3333 16C29.3333 8.6362 23.3638 2.66666 16 2.66666C8.63619 2.66666 2.66666 8.6362 2.66666 16C2.66666 23.3638 8.63619 29.3333 16 29.3333Z" stroke="#F97316" strokeWidth="2.5" />
                        <path d="M16 10.6667V17.3333" stroke="#F97316" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M16 21.3333H16.0133" stroke="#F97316" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </div>

                <div className="mt-6 space-y-3">
                    <h2 id="kyc-enforcement-heading" className="text-2xl font-semibold text-[#002455] md:text-[32px]">Complete Your KYC</h2>
                    <p className="text-[15px] leading-relaxed text-[#6B7280] md:text-base">
                        We need to verify your identity before you can continue using Fastest Exchange. Please complete your KYC details to unlock all features.
                    </p>
                    <p className="text-sm text-[#475569]">
                        Current status: <span className="font-semibold text-[#0F172A]">{statusLabel}</span>
                    </p>
                </div>

                <div className="mt-8">
                    <button
                        type="button"
                        onClick={() => navigate('/dashboard/settings/security/ID')}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-[12px] bg-[var(--primary-color)] py-3 text-[1rem] font-semibold text-white transition hover:bg-[var(--primary-color)]/90 focus:outline-none focus:ring-2 focus:ring-[var(--primary-color)] focus:ring-offset-2"
                    >
                        Complete KYC
                    </button>
                </div>
            </div>
        </div>
    );
};

export default KycRequirementModal;
