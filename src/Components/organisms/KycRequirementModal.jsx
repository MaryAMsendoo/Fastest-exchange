import React, { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useKyc } from '../../context/KycContext';

const formatStatusLabel = (status) => {
    if (!status) return 'Unknown';

    return status
        .split('-')
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');
};

const formatCurrency = (amount, currency = 'NGN') => {
    return new Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    }).format(amount);
};

const KycRequirementModal = () => {
    const navigate = useNavigate();
    const { 
        isModalOpen, 
        closeModal, 
        pendingTransaction, 
        kycStatus, 
        formattedThreshold 
    } = useKyc();

    const statusLabel = useMemo(() => formatStatusLabel(kycStatus), [kycStatus]);

    useEffect(() => {
        if (!isModalOpen) return;
        if (typeof document === 'undefined') return;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, [isModalOpen]);

    if (!isModalOpen) {
        return null;
    }

    const handleCompleteKyc = () => {
        closeModal();
        navigate('/dashboard/settings/security/ID');
    };

    const handleCancel = () => {
        closeModal();
    };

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
                    <h2 id="kyc-enforcement-heading" className="text-2xl font-semibold text-[#002455] md:text-[32px]">KYC Verification Required</h2>
                    <p className="text-[15px] leading-relaxed text-[#6B7280] md:text-base">
                        Transactions of {formattedThreshold} or above require identity verification. 
                        {pendingTransaction && (
                            <span className="block mt-2 font-medium text-[#0F172A]">
                                Your transaction: {formatCurrency(pendingTransaction.amount, pendingTransaction.currency)}
                                {pendingTransaction.currency !== 'NGN' && (
                                    <span className="text-[#6B7280] font-normal"> (≈ {formatCurrency(pendingTransaction.ngnEquivalent, 'NGN')})</span>
                                )}
                            </span>
                        )}
                    </p>
                    <p className="text-sm text-[#475569]">
                        KYC Status: <span className="font-semibold text-[#0F172A]">{statusLabel}</span>
                    </p>
                </div>

                <div className="mt-8 space-y-3">
                    <button
                        type="button"
                        onClick={handleCompleteKyc}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-[12px] bg-[var(--primary-color)] py-3 text-[1rem] font-semibold text-white transition hover:bg-[var(--primary-color)]/90 focus:outline-none focus:ring-2 focus:ring-[var(--primary-color)] focus:ring-offset-2"
                    >
                        Complete KYC
                    </button>
                    <button
                        type="button"
                        onClick={handleCancel}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-[12px] border border-[#E5E7EB] bg-white py-3 text-[1rem] font-semibold text-[#374151] transition hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#E5E7EB] focus:ring-offset-2"
                    >
                        Cancel Transaction
                    </button>
                </div>
            </div>
        </div>
    );
};

export default KycRequirementModal;
