import React from 'react';
import Button from './Button';
import ArrowUp from './ArrowUp';

export default function Modal({
    title,
    message,
    onContinue,
    onClose,
    primaryActionLabel = 'Continue',
}) {
    const handleBackdropClick = (event) => {
        if (event.target === event.currentTarget) {
            onClose?.();
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/40 backdrop-blur-sm px-4"
            role="dialog"
            aria-modal="true"
            onClick={handleBackdropClick}
        >
            <div className="w-full max-w-[420px] rounded-[32px] bg-white px-6 py-10 text-center shadow-2xl md:px-10">
                <div className="mx-auto flex h-[72px] w-[72px] items-center justify-center rounded-full border border-[#1BB55C33] bg-[#E9FBEF]">
                    <svg
                        width="32"
                        height="32"
                        viewBox="0 0 32 32"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                    >
                        <path
                            d="M16 29.3333C23.3638 29.3333 29.3333 23.3638 29.3333 16C29.3333 8.6362 23.3638 2.66666 16 2.66666C8.63619 2.66666 2.66666 8.6362 2.66666 16C2.66666 23.3638 8.63619 29.3333 16 29.3333Z"
                            stroke="#1BB55C"
                            strokeWidth="2.5"
                        />
                        <path
                            d="M11.3333 16L14.6667 19.3333L21.3333 12.6667"
                            stroke="#1BB55C"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                </div>

                <div className="mt-6 space-y-3">
                    <h2 className="text-2xl font-semibold text-[#002455] md:text-[58px]">{title}</h2>
                    <p className="text-[15px] leading-relaxed text-[#6B7280] md:text-base">{message}</p>
                </div>

                <div className="mt-8">
                    <Button
                        label={primaryActionLabel}
                        buttonVariant="primary"
                        className="!rounded-[12px] !py-3 text-[1rem]"
                        image={<ArrowUp />}
                        onClick={onContinue}
                    />
                </div>
            </div>
        </div>
    );
}
