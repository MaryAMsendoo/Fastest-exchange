import React, { useState, useEffect, useMemo } from 'react';
import avatar from "../../assets/avater.png";
import exchangeSymbol from "../../assets/exchangesymbol.png";
import fastestLogo from "../../assets/svg/logo.svg";
import { getCurrencyIcon } from "../../utils/currencyIcons";
import { useSwap } from '../../context/SwapContext';
import {
    formatAmount,
    formatDateTime,
    formatStatus,
    sanitizeValue,
    buildCurrencyBadge,
    buildReceiptInnerMarkup,
    buildReceiptHtmlDocument,
    buildReceiptPlainText,
    shareReceiptContent,
    buildReceiptFilenamePrefix,
} from '../../utils/receiptShare';

// Progress Bar Component (extracted for reusability)
const TransactionProgressBar = ({ currentStep = 1, steps = 3, stepLabels }) => {
    return (
        <div>
            <div className="w-full max-w-[600px] mx-auto py-4">
                <div className="flex w-full justify-between relative mb-4">
                    {/* Progress Line Background */}
                    <div className="absolute top-1/2 left-0 w-full h-0.5 bg-gray-300 -translate-y-1/2 z-0"></div>

                    {/* Active Progress Line */}
                    <div
                        className="absolute top-1/2 left-0 h-0.5 bg-pink-500 -translate-y-1/2 z-0 transition-all duration-500"
                        style={{ width: `${((currentStep - 1) / (steps - 1)) * 100}%` }}
                    ></div>

                    {/* Step Circles */}
                    {Array.from({ length: steps }, (_, index) => {
                        const stepNumber = index + 1;
                        const isActive = stepNumber <= currentStep;
                        const isCurrent = stepNumber === currentStep;

                        return (
                            <div key={stepNumber} className="relative z-10">
                                <div
                                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${isActive
                                        ? 'bg-pink-500 border-pink-500'
                                        : 'bg-gray-200 border-gray-300'
                                        }`}
                                >
                                    {isActive && stepNumber < currentStep && (
                                        <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                        </svg>
                                    )}
                                    {isCurrent && (
                                        <div className="w-2 h-2 bg-white rounded-full"></div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Step Labels */}
                <div className="flex justify-between text-[.9rem]">
                    {stepLabels.map((label, index) => (
                        <span
                            key={index}
                            className={`${index + 1 <= currentStep
                                ? 'text-[var(--primary-color)] font-medium'
                                : 'text-gray-400'
                                }`}
                            style={{ maxWidth: `${100 / steps}%` }}
                        >
                            {label}
                        </span>
                    ))}
                </div>

            </div>

        </div>
    );
};

export default function TransactionStatusModal({
    currentStep = 1,
    onClose,
    onShare,
    autoCloseDelay = 5000
}) {
    const {
        conversion,
        loading,
        rateError,
    } = useSwap();

    const [estimatedCompletion, setEstimatedCompletion] = useState('');
    const [isSuccess, setIsSuccess] = useState(false);
    const [isSharing, setIsSharing] = useState(false);
    const [shareFeedback, setShareFeedback] = useState(null);

    // Calculate estimated completion time
    useEffect(() => {
        const now = new Date();
        const completionTime = new Date(now.getTime() + 35 * 60000); // 30 minutes from now
        setEstimatedCompletion(completionTime.toLocaleString());
    }, []);

    // Auto-close on success after delay
    useEffect(() => {
        if (currentStep === 3 && !loading && !rateError) {
            setIsSuccess(true);
            const timer = setTimeout(() => {
                onClose();
            }, autoCloseDelay);

            return () => clearTimeout(timer);
        }
    }, [currentStep, loading, rateError, onClose, autoCloseDelay]);

    // Use conversion data from SwapContext instead of old transaction data
    const deliveryDetails = conversion?.deliveryDetails || {};
    const amountSending = conversion?.amountSent || 'N/A';
    const amountReceiving = conversion?.amountReceived || 'N/A';
    const sendingCurrency = conversion?.currencyFrom || '';
    const receivingCurrency = conversion?.currencyTo || '';
    const deliveryMethod = conversion?.deliveryMethod;
    const paymentMethod = conversion?.paymentMethod || 'N/A';

    // Use transaction ID from conversion if available
    const transactionStatus = conversion?.transactionStatus || 'pending';
    const transactionId = conversion?.transactionId || 'Pending';
    const createdAt = conversion?.createdAt;

    const senderName = conversion?.senderName || conversion?.sender_name || 'N/A';
    const senderPhone = conversion?.senderPhone || conversion?.sender_phone || 'N/A';
    const senderAddress = conversion?.senderAddress || conversion?.sender_address || 'N/A';
    const recipientBankName = conversion?.recipientBank || conversion?.recipient_bank || 'N/A';
    const transferTaxes = conversion?.transferTaxes || conversion?.transfer_taxes || 'N/A';

    // Format the transfer taxes value
    const transferTaxesValue = transferTaxes !== 'N/A' ?
        `${formatAmount(transferTaxes)} ${sanitizeValue(sendingCurrency)}` :
        'N/A';

    const trackerStepLabels = [
        <div className='flex flex-col'><span className='text-left font-[900]'>Processing</span> <span className='text-gray-500 text-left text-[.9rem]'>Payment Received and Processing</span></div>,
        'At Recipients Bank',
        'Paid'
    ];

    const plainStepLabels = [
        'Processing - Payment received and in progress',
        'At recipient bank',
        'Paid'
    ];

    // Determine current step based on transaction status if not explicitly provided
    const resolvedCurrentStep = currentStep ||
        (transactionStatus === 'completed' ? 3 :
            transactionStatus === 'processing' ? 2 : 1);

    const deliveryFields = useMemo(() => {
        const details = deliveryDetails || {};
        const networkMap = {
            mtn: 'MTN Mobile Money',
            airtel: 'Airtel Money'
        };

        switch (deliveryMethod) {
            case 'bank-transfer':
                return [
                    {
                        label: `Receiver ${receivingCurrency} Account Name`,
                        value: details.accountName || 'N/A'
                    },
                    {
                        label: `Receiver ${receivingCurrency} Account Number`,
                        value: details.accountNumber || 'N/A'
                    },
                    {
                        label: `Receiver ${receivingCurrency} Bank`,
                        value: details.bankName || details.bank || 'N/A'
                    },
                    {
                        label: 'Narration',
                        value: details.narration || 'No narration'
                    }
                ];
            case 'mobile-money':
                return [
                    {
                        label: `Receiver ${receivingCurrency} Name`,
                        value: details.name || 'N/A'
                    },
                    {
                        label: `Receiver ${receivingCurrency} Number`,
                        value: details.number || 'N/A'
                    },
                    {
                        label: `Receiver ${receivingCurrency} Network`,
                        value: networkMap[details.network] || details.network || 'N/A'
                    },
                    {
                        label: 'Narration',
                        value: details.narration || 'No narration'
                    }
                ];
            case 'cash':
                return [
                    {
                        label: 'Pickup location',
                        value: details.location || 'N/A'
                    },
                    {
                        label: 'Recipient name',
                        value: details.recipientName || 'N/A'
                    },
                    {
                        label: 'Recipient phone number',
                        value: details.recipientPhone || 'N/A'
                    },
                    {
                        label: 'Narration',
                        value: details.additionalInfo || 'No additional info'
                    }
                ];
            default:
                return [
                    {
                        label: 'Delivery details',
                        value: 'Not provided'
                    }
                ];
        }
    }, [deliveryDetails, deliveryMethod, receivingCurrency]);

    const sendingCurrencyIcon = useMemo(
        () => getCurrencyIcon(sendingCurrency),
        [sendingCurrency]
    );

    const receivingCurrencyIcon = useMemo(
        () => getCurrencyIcon(receivingCurrency),
        [receivingCurrency]
    );

    const handleShareClick = async () => {
        const shareTimestamp = new Date();

        const statusLabel = formatStatus(transactionStatus);
        const currentStepLabel = plainStepLabels[resolvedCurrentStep - 1] || plainStepLabels[0];
        const createdAtValue = formatDateTime(createdAt);
        const shareTimestampValue = formatDateTime(shareTimestamp);

        const sendingBadge = buildCurrencyBadge(sendingCurrency, sendingCurrencyIcon);
        const receivingBadge = buildCurrencyBadge(receivingCurrency, receivingCurrencyIcon);

        const deliveryRowsMarkup = deliveryFields
            .map((field) => `
                <div class="info-row">
                    <span class="info-label">${sanitizeValue(field.label)}</span>
                    <span class="info-value">${sanitizeValue(field.value)}</span>
                </div>
            `)
            .join('');

        const amountSentValue = `${formatAmount(amountSending)} ${sanitizeValue(sendingCurrency)}`;
        const amountReceivedValue = `${formatAmount(amountReceiving)} ${sanitizeValue(receivingCurrency)}`;
        const totalDebitedValue = `${formatAmount(conversion?.totalAmount || amountSending)} ${sanitizeValue(sendingCurrency)}`;
        const exchangeRateValue = formatAmount(conversion?.rate || 0, 4);
        const feesValue = formatAmount(conversion?.fees || 0);

        const receiptInnerMarkup = buildReceiptInnerMarkup({
            brandLogo: fastestLogo,
            transactionIdValue: transactionId,
            statusLabel,
            currentStepLabel,
            createdAtValue,
            sendingBadge,
            receivingBadge,
            amountSendingValue: amountSentValue,
            amountReceivingValue: amountReceivedValue,
            exchangeRateValue,
            feesValue,
            totalDebitedValue,
            paymentMethodValue: paymentMethod,
            estimatedCompletionValue: estimatedCompletion,
            deliveryRowsMarkup,
            shareTimestampValue,
            senderName: sanitizeValue(senderName),
            senderPhone: sanitizeValue(senderPhone),
            senderAddress: sanitizeValue(senderAddress),
            recipientBankName: sanitizeValue(recipientBankName),
            transferTaxesValue: transferTaxesValue,
        });

        const receiptHtmlDocument = buildReceiptHtmlDocument(receiptInnerMarkup);
        const receiptPlainText = buildReceiptPlainText({
    transactionIdValue: transactionId,
    statusLabel,
    currentStepLabel,
    createdAtValue,
    amountSendingValue: amountSentValue,
    amountReceivingValue: amountReceivedValue,
    exchangeRateValue,
    feesValue,
    totalDebitedValue,
    paymentMethodValue: paymentMethod,
    estimatedCompletionValue: estimatedCompletion,
    deliveryFieldsData: deliveryFields,
    shareTimestampValue,
    senderName: sanitizeValue(senderName),
    senderPhone: sanitizeValue(senderPhone),
    senderAddress: sanitizeValue(senderAddress),
    recipientBankName: sanitizeValue(recipientBankName),
    transferTaxesValue: transferTaxesValue,
});

        setShareFeedback(null);
        setIsSharing(true);

        try {
            const filenamePrefix = buildReceiptFilenamePrefix(transactionId);
            const result = await shareReceiptContent({
                receiptInnerMarkup,
                receiptHtmlDocument,
                receiptPlainText,
                shareTimestampValue,
                onShare,
                filenamePrefix,
                shareTitle: 'Fastest Exchange Receipt',
                shareText: 'Transaction receipt from Fastest Exchange.',
            });

            if (result) {
                setShareFeedback(result);
            }
        } finally {
            setIsSharing(false);
        }
    };

    return (
        <div className='fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4'>
            <div className='bg-white px-8 py-6 rounded-lg shadow-xl w-full max-w-[600px] max-h-[90vh] overflow-y-auto'>
                <div className='text-[var(--primary-color)] text-center'>

                    <h2 className='text-[var(--primary-color)] text-center mb-4 font-[700]'>Transaction Processing</h2>
                    {/* Error display */}
                    {rateError && (
                        <div className='bg-red-50 border border-red-200 rounded-lg p-3 mb-4'>
                            <p className='text-red-700 text-sm'>{rateError}</p>
                        </div>
                    )}

                    {/* Avatar */}
                    <div className='w-16 h-16 mx-auto mb-4'>
                        <img
                            src={avatar}
                            alt="Transaction status"
                            className='w-full h-full object-cover rounded-full border-2 border-gray-200'
                        />
                    </div>

                    {/* Exchange Amount */}
                    <div className='flex items-center justify-center gap-4 border-b border-gray-200 pb-4 mb-4'>
                        <div className='text-center'>
                            <span className='text-lg font-semibold block'>
                                {formatAmount(amountSending)} {sendingCurrency}
                            </span>
                        </div>

                        <img
                            src={exchangeSymbol}
                            alt="exchange"
                            className='w-12 h-10'
                        />

                        <div className='text-center'>
                            <span className='text-lg font-semibold block'>
                                {formatAmount(amountReceiving)} {receivingCurrency}
                            </span>
                        </div>
                    </div>

                    {/* Transfer Tracker Section */}
                    <div className='w-full'>
                        <h3 className='font-semibold mb-3 text-[var(--primary-color)]'>
                            Transfer Tracker
                        </h3>

                        {/* Time Info */}
                        <div className='text-center mb-2 flex items-center justify-center gap-3'>
                            <p className='text-gray-600 text-sm'>
                                Receiver should be credited by
                            </p>
                            <span className='bg-[#E7EBFF] px-3 py-1 rounded-lg text-sm font-medium text-[var(--primary-color)]'>
                                {estimatedCompletion}
                            </span>
                        </div>

                        {/* Progress Bar */}
                        <TransactionProgressBar
                            currentStep={resolvedCurrentStep}
                            steps={3}
                            stepLabels={trackerStepLabels}
                        />

                        {/* Loading indicator */}
                        {loading && (
                            <div className='flex justify-center my-4'>
                                <div className='animate-spin rounded-full h-6 w-6 border-b-2 border-pink-500'></div>
                                <span className='ml-2 text-gray-600'>Processing...</span>
                                <span></span>
                            </div>
                        )}

                        {/* Action Buttons */}
                        <div className='flex flex-wrap items-center justify-center gap-3 mt-6'>
                            <button
                                onClick={onClose}
                                className='flex items-center justify-center px-6 bg-[var(--primary-color)] text-[#2AD5FF] py-3 rounded-lg font-[500] hover:bg-opacity-90 transition-all duration-200 min-w-[200px]'
                            >
                                {isSuccess ? 'Done' : 'Go to Transactions'}
                            </button>

                            {/* <button
                                onClick={handleShareClick}
                                disabled={isSharing}
                                aria-label="Share receipt"
                                aria-busy={isSharing}
                                className='flex items-center justify-center w-[42px] h-[40px] rounded-lg bg-[#D61F7E] text-white transition-colors hover:bg-[#c01873] disabled:opacity-60 disabled:cursor-not-allowed'
                                title="Share receipt"
                            >
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M17 22C16.1667 22 15.4583 21.7083 14.875 21.125C14.2917 20.5417 14 19.8333 14 19C14 18.9 14.025 18.6667 14.075 18.3L7.05 14.2C6.78333 14.45 6.475 14.646 6.125 14.788C5.775 14.93 5.4 15.0007 5 15C4.16667 15 3.45833 14.7083 2.875 14.125C2.29167 13.5417 2 12.8333 2 12C2 11.1667 2.29167 10.4583 2.875 9.875C3.45833 9.29167 4.16667 9 5 9C5.4 9 5.775 9.071 6.125 9.213C6.475 9.355 6.78333 9.55067 7.05 9.8L14.075 5.7C14.0417 5.58333 14.021 5.471 14.013 5.363C14.005 5.255 14.0007 5.134 14 5C14 4.16667 14.2917 3.45833 14.875 2.875C15.4583 2.29167 16.1667 2 17 2C17.8333 2 18.5417 2.29167 19.125 2.875C19.7083 3.45833 20 4.16667 20 5C20 5.83333 19.7083 6.54167 19.125 7.125C18.5417 7.70833 17.8333 8 17 8C16.6 8 16.225 7.929 15.875 7.787C15.525 7.645 15.2167 7.44933 14.95 7.2L7.925 11.3C7.95833 11.4167 7.97933 11.5293 7.988 11.638C7.99667 11.7467 8.00067 11.8673 8 12C7.99933 12.1327 7.99533 12.2537 7.988 12.363C7.98067 12.4723 7.95967 12.5847 7.925 12.7L14.95 16.8C15.2167 16.55 15.525 16.3543 15.875 16.213C16.225 16.0717 16.6 16.0007 17 16C17.8333 16 18.5417 16.2917 19.125 16.875C19.7083 17.4583 20 18.1667 20 19C20 19.8333 19.7083 20.5417 19.125 21.125C18.5417 21.7083 17.8333 22 17 22Z" fill="white" />
                                </svg>
                                {isSharing ? (
                                    <span className='sr-only'>Preparing receipt...</span>
                                ) : null}
                            </button> */}
                        </div>

                        {shareFeedback?.message && (
                            <p className={`text-sm text-center mt-3 ${shareFeedback.type === 'error' ? 'text-red-500' : 'text-gray-600'}`}>
                                {shareFeedback.message}
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}