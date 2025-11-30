import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { useUser } from '../Components/auth/UserContext';

// Threshold in NGN (200,000 Naira)
const KYC_THRESHOLD_NGN = 200000;

// Approximate exchange rates to NGN for threshold calculation
// These are fallback rates - ideally should come from the exchange rate service
const CURRENCY_TO_NGN_RATES = {
    NGN: 1,
    USD: 1600,      // 1 USD ≈ 1600 NGN
    UGX: 0.43,      // 1 UGX ≈ 0.43 NGN
    XAF: 2.65,      // 1 XAF ≈ 2.65 NGN
    USDT: 1600,     // 1 USDT ≈ 1600 NGN
    EUR: 1750,      // 1 EUR ≈ 1750 NGN
    GBP: 2050,      // 1 GBP ≈ 2050 NGN
    KES: 12.5,      // 1 KES ≈ 12.5 NGN
    GHS: 130,       // 1 GHS ≈ 130 NGN
    ZAR: 90,        // 1 ZAR ≈ 90 NGN
};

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

const KycContext = createContext();

export const KycProvider = ({ children }) => {
    const { user } = useUser();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [pendingTransaction, setPendingTransaction] = useState(null);

    // Derive KYC status from user data
    const kycStatus = useMemo(() => {
        if (!user) return 'unverified';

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

    const isKycVerified = kycStatus === 'verified';

    /**
     * Convert an amount from a given currency to NGN equivalent
     */
    const convertToNGN = useCallback((amount, currency) => {
        const numericAmount = typeof amount === 'string' 
            ? parseFloat(amount.replace(/,/g, '')) 
            : amount;
        
        if (!numericAmount || isNaN(numericAmount)) return 0;

        const currencyUpper = (currency || 'NGN').toUpperCase();
        const rate = CURRENCY_TO_NGN_RATES[currencyUpper] || 1;
        
        return numericAmount * rate;
    }, []);

    /**
     * Check if a transaction amount exceeds the KYC threshold
     */
    const isAboveKycThreshold = useCallback((amount, currency) => {
        const ngnEquivalent = convertToNGN(amount, currency);
        return ngnEquivalent >= KYC_THRESHOLD_NGN;
    }, [convertToNGN]);

    /**
     * Check if KYC is required for a transaction
     * Returns true if amount >= 200,000 NGN equivalent AND user is not KYC verified
     */
    const requiresKyc = useCallback((amount, currency) => {
        if (isKycVerified) return false;
        return isAboveKycThreshold(amount, currency);
    }, [isKycVerified, isAboveKycThreshold]);

    /**
     * Attempt to proceed with a transaction
     * If KYC is required, shows modal and returns false
     * If KYC is not required, returns true
     */
    const checkAndProceed = useCallback((amount, currency, transactionDetails = null, onProceed = null) => {
        if (!requiresKyc(amount, currency)) {
            // KYC not required, proceed with transaction
            if (onProceed) {
                onProceed();
            }
            return true;
        }

        // KYC is required, show modal
        setPendingTransaction({
            amount,
            currency,
            ngnEquivalent: convertToNGN(amount, currency),
            details: transactionDetails,
        });
        
        setIsModalOpen(true);
        return false;
    }, [requiresKyc, convertToNGN]);

    /**
     * Close the KYC modal
     */
    const closeModal = useCallback(() => {
        setIsModalOpen(false);
        setPendingTransaction(null);
    }, []);

    /**
     * Format the threshold for display
     */
    const formattedThreshold = useMemo(() => {
        return new Intl.NumberFormat('en-NG', {
            style: 'currency',
            currency: 'NGN',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(KYC_THRESHOLD_NGN);
    }, []);

    const value = {
        // State
        isModalOpen,
        pendingTransaction,
        kycStatus,
        isKycVerified,
        threshold: KYC_THRESHOLD_NGN,
        formattedThreshold,

        // Actions
        checkAndProceed,
        closeModal,
        requiresKyc,
        isAboveKycThreshold,
        convertToNGN,
    };

    return (
        <KycContext.Provider value={value}>
            {children}
        </KycContext.Provider>
    );
};

export const useKyc = () => {
    const context = useContext(KycContext);
    if (!context) {
        throw new Error('useKyc must be used within a KycProvider');
    }
    return context;
};

export default KycContext;
