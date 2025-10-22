import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { Download, Search, Share2, X } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import FlagNGN from '../assets/svg/ngn.svg';
import FlagUSD from '../assets/svg/usd.svg';
import FlagUGX from '../assets/svg/ugx.svg';
import FlagXAF from '../assets/svg/xaf.svg';
import fastestLogo from '../assets/svg/logo.svg';
import { getCurrencyIcon } from '../utils/currencyIcons';
import {
  formatAmount as formatReceiptAmount,
  formatDateTime as formatReceiptDateTime,
  formatStatus as formatReceiptStatus,
  sanitizeValue as sanitizeReceiptValue,
  buildCurrencyBadge,
  buildReceiptInnerMarkup,
  buildReceiptHtmlDocument,
  buildReceiptPlainText,
  shareReceiptContent,
  buildReceiptFilenamePrefix,
} from '../utils/receiptShare';
import useGet from '../hooks/useGet';
import Loader from '../Components/atoms/Loader';

const TABS = ['All', 'Processing', 'Completed', 'Failed'];

const SUCCESS_STATES = ['success', 'successful', 'completed', 'complete', 'done', 'approved', 'paid', '2'];
const PROCESSING_STATES = ['processing', 'processed', 'pending', 'initiated', 'initiated ', 'initiating', 'in-progress', 'in progress', 'queued', 'created', 'waiting', '0', '1'];
const FAILURE_STATES = ['failed', 'fail', 'declined', 'rejected', 'cancelled', 'canceled', 'error', 'expired', '3'];

const toTitleCase = (value) => {
  if (!value) return '';
  const lower = String(value).toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
};

const normaliseStatus = (value) => {
  const raw = String(value ?? '').trim().toLowerCase();

  if (SUCCESS_STATES.includes(raw)) {
    return { label: 'Successful', group: 'Successful' };
  }

  if (FAILURE_STATES.includes(raw)) {
    return { label: 'Failed', group: 'Failed' };
  }

  if (PROCESSING_STATES.includes(raw) || !raw) {
    return { label: 'Processing', group: 'Processing' };
  }

  const fallback = toTitleCase(raw);
  return {
    label: fallback || 'Processing',
    group: 'Processing',
  };
};

const filterTransactionsByStatus = (transactions, activeTab) => {
  const byGroup = (group) => transactions.filter((t) => (t.statusGroup || t.status) === group);

  switch (activeTab) {
    case 'Processing':
      return byGroup('Processing');
    case 'Failed':
      return byGroup('Failed');
    case 'Completed':
      return byGroup('Successful');
    case 'All':
    default:
      return transactions;
  }
};

const FLAG_ICONS = {
  NG: FlagNGN,
  NGN: FlagNGN,
  US: FlagUSD,
  USA: FlagUSD,
  USD: FlagUSD,
  CM: FlagXAF,
  XAF: FlagXAF,
  UG: FlagUGX,
  UGA: FlagUGX,
  UGX: FlagUGX,
};

const COUNTRY_NAMES = {
  NG: 'Nigeria',
  NGN: 'Nigeria',
  US: 'United States',
  USA: 'United States',
  USD: 'United States',
  CM: 'Cameroon',
  XAF: 'Cameroon',
  UG: 'Uganda',
  UGA: 'Uganda',
  UGX: 'Uganda',
};

const PLAIN_PROGRESS_STEP_LABELS = [
  'Processing - Payment received and in progress',
  'At recipient bank',
  'Paid',
];

const pickValue = (...candidates) => {
  for (const candidate of candidates) {
    if (candidate !== undefined && candidate !== null && candidate !== '') {
      return candidate;
    }
  }

  return null;
};

const parseNumericValue = (value) => {
  if (value === null || value === undefined) {
    return null;
  }

  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) {
      return null;
    }

    const normalised = trimmed.replace(/[^0-9.,-]/g, '').replace(/,/g, '');
    if (!normalised) {
      return null;
    }

    const parsed = Number.parseFloat(normalised);
    return Number.isFinite(parsed) ? parsed : null;
  }

  return null;
};

const formatAmountWithCurrency = (rawValue, currencyCode, decimals = 2) => {
  const currencyText = sanitizeReceiptValue(currencyCode);
  const numeric = parseNumericValue(rawValue);

  if (numeric === null) {
    const fallback = sanitizeReceiptValue(rawValue);
    if (fallback === 'N/A') {
      return currencyText === 'N/A' ? 'N/A' : `N/A ${currencyText}`;
    }

    return currencyText === 'N/A' ? fallback : `${fallback} ${currencyText}`;
  }

  const formatted = formatReceiptAmount(numeric, decimals);
  return currencyText === 'N/A' ? formatted : `${formatted} ${currencyText}`;
};

const resolveCurrentStep = (transaction) => {
  const status = String(transaction?.status ?? '').trim().toLowerCase();
  const group = String(transaction?.statusGroup ?? '').trim().toLowerCase();

  if (SUCCESS_STATES.includes(status) || SUCCESS_STATES.includes(group)) {
    return 3;
  }

  if (PROCESSING_STATES.includes(status) || PROCESSING_STATES.includes(group)) {
    return 2;
  }

  return 1;
};

const getDeliveryFields = (transaction) => {
  if (!transaction) {
    return [
      {
        label: 'Delivery details',
        value: 'Not provided',
      },
    ];
  }

  const details = transaction.deliveryDetails || {};
  const receivingCurrency = transaction.currency_to || '';
  const networkKey = typeof details.network === 'string' ? details.network.toLowerCase() : details.network;
  const networkMap = {
    mtn: 'MTN Mobile Money',
    airtel: 'Airtel Money',
  };

  switch (transaction.deliveryMethod) {
    case 'bank-transfer':
      return [
        {
          label: `Receiver ${receivingCurrency} Account Name`,
          value: details.accountName || details.account_name || 'N/A',
        },
        {
          label: `Receiver ${receivingCurrency} Account Number`,
          value: details.accountNumber || details.account_number || 'N/A',
        },
        {
          label: `Receiver ${receivingCurrency} Bank`,
          value: details.bankName || details.bank || 'N/A',
        },
        {
          label: 'Narration',
          value: details.narration || 'No narration',
        },
      ];
    case 'mobile-money':
      return [
        {
          label: `Receiver ${receivingCurrency} Name`,
          value: details.name || 'N/A',
        },
        {
          label: `Receiver ${receivingCurrency} Number`,
          value: details.number || details.phone || 'N/A',
        },
        {
          label: `Receiver ${receivingCurrency} Network`,
          value: networkMap[networkKey] || details.network || 'N/A',
        },
        {
          label: 'Narration',
          value: details.narration || 'No narration',
        },
      ];
    case 'cash':
      return [
        {
          label: 'Pickup location',
          value: details.location || 'N/A',
        },
        {
          label: 'Recipient name',
          value: details.recipientName || details.name || 'N/A',
        },
        {
          label: 'Recipient phone number',
          value: details.recipientPhone || details.phone || 'N/A',
        },
        {
          label: 'Narration',
          value: details.additionalInfo || details.narration || 'No additional info',
        },
      ];
    default:
      return [
        {
          label: 'Delivery details',
          value: 'Not provided',
        },
      ];
  }
};

const buildTransactionShareArtifacts = (transaction) => {
  if (!transaction) {
    return null;
  }

  const shareTimestamp = new Date();
  const shareTimestampValue = formatReceiptDateTime(shareTimestamp);
  const currentStep = resolveCurrentStep(transaction);
  const currentStepLabel = PLAIN_PROGRESS_STEP_LABELS[currentStep - 1] || PLAIN_PROGRESS_STEP_LABELS[0];
  const statusLabel = formatReceiptStatus(transaction.status);

  const sendingCurrency = transaction.currency_from;
  const receivingCurrency = transaction.currency_to;

  const sendingBadge = buildCurrencyBadge(sendingCurrency, getCurrencyIcon(sendingCurrency));
  const receivingBadge = buildCurrencyBadge(receivingCurrency, getCurrencyIcon(receivingCurrency));

  const deliveryFields = getDeliveryFields(transaction);
  const deliveryRowsMarkup = deliveryFields
    .map((field) => `
                <div class="info-row">
                    <span class="info-label">${sanitizeReceiptValue(field.label)}</span>
                    <span class="info-value">${sanitizeReceiptValue(field.value)}</span>
                </div>
            `)
    .join('');

  const amountSentRaw = pickValue(
    transaction.transactionData?.amount_sent,
    transaction.transactionData?.amount,
    transaction.transactionData?.total_amount,
    transaction.transactionData?.amount_paid,
    transaction.metadata?.amount_sent,
    transaction.metadata?.amount,
    transaction.metadata?.total_amount,
    transaction.amount
  );

  const amountReceivedRaw = pickValue(
    transaction.transactionData?.amount_received,
    transaction.transactionData?.amount,
    transaction.transactionData?.total_amount,
    transaction.transactionData?.amount_paid,
    transaction.metadata?.amount_received,
    transaction.metadata?.amount,
    transaction.metadata?.total_amount,
    transaction.amountReceived
  );

  const totalDebitedRaw = pickValue(
    transaction.transactionData?.total_amount,
    transaction.transactionData?.amount_sent,
    transaction.transactionData?.amount_debited,
    transaction.metadata?.total_amount,
    transaction.metadata?.amount_sent,
    transaction.metadata?.amount_debited,
    transaction.amount
  );

  const feesRaw = pickValue(
    transaction.transactionData?.fee,
    transaction.transactionData?.fees,
    transaction.transactionData?.charge,
    transaction.transactionData?.charges,
    transaction.metadata?.fee,
    transaction.metadata?.fees,
    transaction.metadata?.charge,
    transaction.metadata?.charges,
    transaction.fee,
    transaction.fees
  );

  const exchangeRateRaw = pickValue(
    transaction.transactionData?.rate,
    transaction.transactionData?.exchange_rate,
    transaction.transactionData?.exchangeRate,
    transaction.metadata?.rate,
    transaction.metadata?.exchange_rate,
    transaction.metadata?.exchangeRate,
    transaction.exchange_rate,
    transaction.rate,
    transaction.exchangeRate
  );

  const estimatedCompletionRaw = pickValue(
    transaction.transactionData?.estimated_completion,
    transaction.transactionData?.estimatedCompletion,
    transaction.metadata?.estimated_completion,
    transaction.metadata?.estimatedCompletion,
    transaction.estimated_completion,
    transaction.estimatedCompletion
  );

  const paymentMethodValue = sanitizeReceiptValue(
    transaction.paymentMethod || transaction.transactionData?.payment_method || transaction.payment_method
  );

  const amountSendingValue = formatAmountWithCurrency(amountSentRaw, sendingCurrency);
  const amountReceivingValue = formatAmountWithCurrency(amountReceivedRaw, receivingCurrency);
  const totalDebitedValue = formatAmountWithCurrency(totalDebitedRaw, sendingCurrency);

  const exchangeRateValue = (() => {
    const numeric = parseNumericValue(exchangeRateRaw);
    if (numeric === null) {
      return sanitizeReceiptValue(exchangeRateRaw);
    }
    return formatReceiptAmount(numeric, 4);
  })();

  const feesValue = formatAmountWithCurrency(feesRaw, sendingCurrency);
  const estimatedCompletionValue = estimatedCompletionRaw
    ? formatReceiptDateTime(estimatedCompletionRaw)
    : 'N/A';

  const createdAtCandidate = pickValue(
    transaction.transactionData?.created_at,
    transaction.transactionData?.createdAt,
    transaction.transactionData?.transaction_date,
    transaction.transactionData?.timestamp,
    transaction.metadata?.created_at,
    transaction.metadata?.createdAt,
    transaction.metadata?.transaction_date,
    transaction.metadata?.timestamp,
    transaction.date
  );

  const createdAtValue = createdAtCandidate
    ? formatReceiptDateTime(createdAtCandidate)
    : 'N/A';

  const receiptInnerMarkup = buildReceiptInnerMarkup({
    brandLogo: fastestLogo,
    transactionIdValue: transaction.id,
    statusLabel,
    currentStepLabel,
    createdAtValue,
    sendingBadge,
    receivingBadge,
    amountSendingValue,
    amountReceivingValue,
    exchangeRateValue,
    feesValue,
    totalDebitedValue,
    paymentMethodValue,
    estimatedCompletionValue,
    deliveryRowsMarkup,
    shareTimestampValue,
  });

  const receiptHtmlDocument = buildReceiptHtmlDocument(receiptInnerMarkup);
  const receiptPlainText = buildReceiptPlainText({
    transactionIdValue: transaction.id,
    statusLabel,
    currentStepLabel,
    createdAtValue,
    amountSendingValue,
    amountReceivingValue,
    exchangeRateValue,
    feesValue,
    totalDebitedValue,
    paymentMethodValue,
    estimatedCompletionValue,
    deliveryFieldsData: deliveryFields,
    shareTimestampValue,
  });

  return {
    shareTimestampValue,
    receiptInnerMarkup,
    receiptHtmlDocument,
    receiptPlainText,
  };
};

const shareTransactionReceipt = async ({ transaction, onShare } = {}) => {
  if (!transaction) {
    return { type: 'error', message: 'Transaction data unavailable.' };
  }

  const artifacts = buildTransactionShareArtifacts(transaction);
  if (!artifacts) {
    return { type: 'error', message: 'Could not prepare receipt details.' };
  }

  return shareReceiptContent({
    ...artifacts,
    onShare,
    filenamePrefix: buildReceiptFilenamePrefix(transaction.id),
    shareTitle: 'Fastest Exchange Receipt',
    shareText: 'Transaction receipt from Fastest Exchange.',
  });
};

const getTransactionList = (payload) => {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;

  const candidates = [
    payload?.results,
    payload?.data?.results,
    payload?.data?.data,
    payload?.data?.items,
    payload?.data,
    payload?.items,
    payload?.transactions,
    payload?.raw_data?.data?.results,
    payload?.raw_data?.data,
    payload?.raw_data,
  ];

  const directMatch = candidates.find(Array.isArray);
  if (Array.isArray(directMatch)) {
    return directMatch;
  }

  const nestedMatch = Object.values(payload).find(Array.isArray);
  return Array.isArray(nestedMatch) ? nestedMatch : [];
};

const formatDate = (value) => {
  if (!value) return 'N/A';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return 'N/A';
  }

  return date.toLocaleDateString();
};

const formatAmount = (value, currency) => {
  if (value === null || value === undefined) {
    return 'N/A';
  }

  if (typeof value === 'string' && value.trim() === '-') {
    return 'N/A';
  }

  const numeric = Number(
    typeof value === 'string' ? value.replace(/,/g, '') : value
  );
  if (!Number.isFinite(numeric)) {
    return 'N/A';
  }

  const currencyCode = (currency || '').toUpperCase();

  try {
    if (currencyCode && currencyCode.length === 3) {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currencyCode,
      }).format(numeric);
    }

    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(numeric);
  } catch (error) {
    console.error('Amount formatting failed:', error);
    return numeric.toLocaleString();
  }
};

const normaliseCountry = (value) => {
  if (!value || typeof value !== 'string') {
    return '';
  }

  return value.trim().toUpperCase();
};

const parseJsonValue = (value) => {
  if (!value) {
    return null;
  }

  if (typeof value === 'object') {
    return value;
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) {
      return null;
    }

    try {
      return JSON.parse(trimmed);
    } catch (error) {
      return null;
    }
  }

  return null;
};

const resolveExtendedTransactionData = (transaction) => {
  const metadataCandidates = [
    transaction?.metadata,
    transaction?.meta_data,
    transaction?.transaction_metadata,
    transaction?.transaction_meta,
  ];

  let metadata = {};
  for (const candidate of metadataCandidates) {
    const parsed = parseJsonValue(candidate);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      metadata = parsed;
      break;
    }
  }

  const transactionDataCandidates = [
    transaction?.transactionData,
    transaction?.transaction_data,
    metadata?.transactionData,
    metadata?.transaction_data,
  ];

  let transactionData = {};
  for (const candidate of transactionDataCandidates) {
    const parsed = parseJsonValue(candidate);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      transactionData = parsed;
      break;
    }
  }

  const deliveryDetailsCandidates = [
    transaction?.delivery_details,
    transactionData?.delivery_details,
    metadata?.delivery_details,
  ];

  let deliveryDetails = {};
  for (const candidate of deliveryDetailsCandidates) {
    const parsed = parseJsonValue(candidate);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      deliveryDetails = parsed;
      break;
    }
  }

  const paymentMethod =
    transactionData?.payment_method ||
    transaction?.payment_method ||
    metadata?.payment_method ||
    deliveryDetails?.type ||
    '';

  const deliveryMethod =
    transactionData?.delivery_method ||
    transaction?.delivery_method ||
    metadata?.delivery_method ||
    '';

  const paymentProofName =
    metadata?.payment_proof_name ||
    metadata?.paymentProofName ||
    transaction?.payment_proof_name ||
    '';

  const paymentProofUrlCandidates = [
    metadata?.payment_proof_url,
    metadata?.paymentProofUrl,
    metadata?.payment_proof,
    metadata?.paymentProof,
    transaction?.payment_proof_url,
    transaction?.paymentProofUrl,
    transaction?.payment_proof,
    transaction?.paymentProof,
    transactionData?.payment_proof_url,
    transactionData?.paymentProofUrl,
    deliveryDetails?.payment_proof_url,
    deliveryDetails?.paymentProofUrl,
  ];

  let paymentProofUrl = '';
  for (const candidate of paymentProofUrlCandidates) {
    if (typeof candidate === 'string' && candidate.trim()) {
      paymentProofUrl = candidate.trim();
      break;
    }
  }

  const transactionPin =
    metadata?.transaction_pin ||
    metadata?.transactionPin ||
    '';

  return {
    metadata,
    transactionData,
    deliveryDetails,
    paymentMethod,
    deliveryMethod,
    paymentProofName,
    paymentProofUrl,
    transactionPin,
  };
};

const resolveSenderName = (transaction) => {
  const candidates = [
    transaction?.sender,
    transaction?.sender_name,
    transaction?.senderName,
    transaction?.customer_name,
    transaction?.customerName,
    transaction?.initiator,
    transaction?.created_by,
    transaction?.user?.full_name,
    transaction?.user?.name,
    transaction?.user_name,
    transaction?.userEmail,
    transaction?.user_email,
    transaction?.email,
  ];

  for (const candidate of candidates) {
    if (typeof candidate === 'string') {
      const trimmed = candidate.trim();
      if (trimmed) {
        return trimmed;
      }
    }
  }

  return 'N/A';
};

const resolveBeneficiaryName = (transaction, deliveryDetails) => {
  const candidates = [
    deliveryDetails?.name,
    deliveryDetails?.accountName,
    deliveryDetails?.account_name,
    deliveryDetails?.beneficiary_name,
    deliveryDetails?.recipientName,
    transaction?.beneficiary,
    transaction?.beneficiary_name,
    transaction?.receiver_name,
    transaction?.recipient_name,
    transaction?.customer_name,
    transaction?.user_email,
  ];

  for (const candidate of candidates) {
    if (typeof candidate === 'string') {
      const trimmed = candidate.trim();
      if (trimmed) {
        return trimmed;
      }
    }
  }

  return 'N/A';
};

const formatDisplayValue = (value) => {
  if (typeof value !== 'string') {
    return value;
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return trimmed;
  }

  if (!/[-_]/.test(trimmed)) {
    return trimmed;
  }

  const normalised = trimmed.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();
  return normalised.toUpperCase();
};

const buildTransactionModel = (transaction, index) => {
  const statusInfo = normaliseStatus(
    transaction?.status ??
    transaction?.transaction_status ??
    transaction?.state ??
    transaction?.status_label ??
    transaction?.transactionStatus
  );

  const resolvedCurrency =
    transaction?.currency ??
    transaction?.currency_code ??
    transaction?.origin_currency ??
    transaction?.target_currency ??
    transaction?.amount_currency;

  const extendedData = resolveExtendedTransactionData(transaction);
  const senderName = resolveSenderName(transaction);
  const beneficiaryName = resolveBeneficiaryName(transaction, extendedData.deliveryDetails);

  return {
    id:
      transaction?.id ??
      transaction?.transaction_id ??
      transaction?.reference ??
      transaction?.transaction_reference ??
      `txn-${index + 1}`,
    reason:
      transaction?.reason ??
      transaction?.details ??
      transaction?.description ??
      transaction?.narration ??
      transaction?.transaction_type ??
      transaction?.title ??
      `Transaction ${index + 1}`,
    sender: senderName,
    beneficiary:
      beneficiaryName,
    amount: formatAmount(
      transaction?.amount ??
      transaction?.amount_local ??
      transaction?.amount_sent ??
      transaction?.value ??
      transaction?.total_amount ??
      extendedData.transactionData?.total_amount,
      resolvedCurrency
    ),
    amountReceived: formatAmount(
      transaction?.amount ??
      transaction?.amount_local ??
      transaction?.amount_received ??
      transaction?.value ??
      transaction?.total_amount ??
      extendedData.transactionData?.total_amount,
      resolvedCurrency
    ),
    exchange_rate:
      Intl.NumberFormat('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(transaction?.exchange_rate ??
        transaction?.rate),
    date: formatDate(
      transaction?.created_at ??
      transaction?.createdAt ??
      transaction?.date ??
      transaction?.transaction_date ??
      transaction?.updated_at
    ),
    status: statusInfo.label,
    statusGroup: statusInfo.group,
    country: normaliseCountry(
      transaction?.country ??
      transaction?.destination_country ??
      transaction?.receiver_country ??
      transaction?.beneficiary_country ??
      transaction?.currency_from
    ),
    countryReceived: normaliseCountry(
      transaction?.country ??
      transaction?.destination_country ??
      transaction?.receiver_country ??
      transaction?.beneficiary_country ??
      transaction?.currency_to
    ),
    currency_to: transaction?.currency_to || '',
    currency_from: transaction?.currency_from || '',
    paymentMethod: extendedData.paymentMethod,
    deliveryMethod: extendedData.deliveryMethod,
    deliveryDetails: extendedData.deliveryDetails,
    transactionData: extendedData.transactionData,
    metadata: extendedData.metadata,
    paymentProofName: extendedData.paymentProofName,
    paymentProofUrl: extendedData.paymentProofUrl,
    transactionPin: extendedData.transactionPin,
  };
};

function CountryFlag({ country }) {
  const normalizedCountry = country?.toUpperCase?.() || '';
  const flagSrc = FLAG_ICONS[normalizedCountry];

  if (!flagSrc) {
    return <span className="text-lg mr-2">🌍</span>;
  }

  const altText = COUNTRY_NAMES[normalizedCountry] || normalizedCountry;

  return (
    <img
      src={flagSrc}
      alt={`Flag of ${altText}`}
      className="w-6 h-6 mr-2"
      loading="lazy"
    />
  );
}

function StatusBadge({ status, intent }) {
  const getStatusStyle = (value) => {
    switch (value) {
      case 'Processing':
        return 'text-yellow-400';
      case 'Successful':
        return 'text-green-600';
      case 'Failed':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const resolvedIntent = intent || status;

  return <span className={`text-sm font-medium ${getStatusStyle(resolvedIntent)}`}>{status}</span>;
}

const IMAGE_PREVIEW_EXTENSIONS = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg'];

const getFileExtension = (value) => {
  if (!value || typeof value !== 'string') {
    return '';
  }

  const withoutQuery = value.split('#')[0].split('?')[0];
  const segments = withoutQuery.split('.');
  if (segments.length <= 1) {
    return '';
  }

  return segments.pop().toLowerCase();
};

const isLikelyUrl = (value) => {
  if (typeof value !== 'string') {
    return null;
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  if (trimmed.startsWith('data:') || trimmed.startsWith('blob:')) {
    return trimmed;
  }

  try {
    if (typeof window !== 'undefined' && window.location) {
      new URL(trimmed, window.location.origin);
    } else {
      new URL(trimmed, 'http://localhost');
    }
    return trimmed;
  } catch (error) {
    return null;
  }
};

function PaymentProofPreview({ url, name }) {
  const [imageError, setImageError] = useState(false);
  const validUrl = useMemo(() => isLikelyUrl(url), [url]);

  useEffect(() => {
    setImageError(false);
  }, [validUrl]);

  const extension = useMemo(() => getFileExtension(validUrl), [validUrl]);
  const isImage = IMAGE_PREVIEW_EXTENSIONS.includes(extension);
  const isPdf = extension === 'pdf';
  const linkLabel = name ? `${name}` : 'Open file';

  if (!validUrl || imageError) {
    return (
      <div className="space-y-2">
        <p className="text-sm text-gray-500">Preview not available</p>
        {validUrl ? (
          <a
            href={validUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-[var(--primary-color)] underline"
          >
            {linkLabel}
          </a>
        ) : null}
      </div>
    );
  }

  if (isImage) {
    return (
      <div className="space-y-2">
        <img
          src={validUrl}
          alt={name ? `Payment proof preview for ${name}` : 'Payment proof preview'}
          className="max-h-64 w-full rounded-lg border border-gray-200 bg-gray-50 object-contain"
          onError={() => setImageError(true)}
          loading="lazy"
        />
        <a
          href={validUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-medium text-[var(--primary-color)] underline"
        >
          {linkLabel}
        </a>
      </div>
    );
  }

  if (isPdf) {
    return (
      <div className="space-y-2">
        <object
          data={validUrl}
          type="application/pdf"
          className="h-64 w-full rounded-lg border border-gray-200"
        >
          <p className="text-sm text-gray-500">Preview not available</p>
        </object>
        <a
          href={validUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-medium text-[var(--primary-color)] underline"
        >
          {linkLabel}
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <p className="text-sm text-gray-500">Preview not available</p>
      <a
        href={validUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="text-sm font-medium text-[var(--primary-color)] underline"
      >
        {linkLabel}
      </a>
    </div>
  );
}

function TransactionDetailsModal({ transaction, onClose }) {
  const modalTransaction = transaction;
  const [isSharing, setIsSharing] = useState(false);
  const [shareFeedback, setShareFeedback] = useState(null);

  const deliveryFields = useMemo(() => getDeliveryFields(modalTransaction), [modalTransaction]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const transactionIdRef = modalTransaction?.id;

  useEffect(() => {
    setShareFeedback(null);
    setIsSharing(false);
  }, [transactionIdRef]);

  if (!modalTransaction) {
    return null;
  }

  const formatLabel = (key) =>
    key
      .replace(/[_-]+/g, ' ')
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/^\w|\s\w/g, (char) => char.toUpperCase());

  const formatDetailValue = (value) => {
    if (typeof value === 'number') {
      return value.toLocaleString();
    }

    if (typeof value === 'boolean') {
      return value ? 'Yes' : 'No';
    }

    if (typeof value === 'string') {
      const formatted = formatDisplayValue(value);
      return formatted ?? value;
    }

    return String(value);
  };

  const buildDetailsList = (data, excludeKeys = []) => {
    if (!data || typeof data !== 'object') {
      return [];
    }

    return Object.entries(data)
      .filter(([key]) => !excludeKeys.includes(key))
      .filter(([, value]) => value !== undefined && value !== null && value !== '')
      .filter(([, value]) => typeof value !== 'object')
      .map(([key, value]) => ({
        label: formatLabel(key),
        value: formatDetailValue(value),
      }));
  };

  const ensureItem = (items, label, value) => {
    if (value === undefined || value === null || value === '') {
      return;
    }

    const exists = items.some((item) => item.label.toLowerCase() === label.toLowerCase());
    if (!exists) {
      items.unshift({ label, value: formatDetailValue(value) });
    }
  };

  const summaryItems = [
    { label: 'Transaction ID', value: modalTransaction.id },
    { label: 'Type', value: modalTransaction.reason },
    { label: 'Status', value: modalTransaction.status },
    { label: 'Date', value: modalTransaction.date },
    { label: 'Sender', value: modalTransaction.sender },
    { label: 'Beneficiary', value: modalTransaction.beneficiary },
    { label: 'Amount Sent', value: modalTransaction.currency_from + modalTransaction.amount },
    { label: 'Amount Received', value: modalTransaction.currency_to + modalTransaction.amountReceived },
  ].filter(({ value }) => value !== undefined && value !== null && value !== '');

  const paymentItems = buildDetailsList(modalTransaction.transactionData, ['delivery_details']);
  ensureItem(paymentItems, 'Delivery Method', modalTransaction.deliveryMethod);
  ensureItem(paymentItems, 'Payment Method', modalTransaction.paymentMethod);

  const deliveryItems = deliveryFields.map(({ label, value }) => ({
    label,
    value: formatDetailValue(value),
  }));
  const metadataItems = buildDetailsList(modalTransaction.metadata, [
    'transactionData',
    'transaction_data',
    'delivery_details',
    'transaction_pin',
    'transactionPin',
    'payment_proof_name',
    'paymentProofName',
  ]);

  const extraMetadata = [
    // { label: 'Transaction PIN', value: modalTransaction.transactionPin },
    { label: 'Payment Proof', value: modalTransaction.paymentProofName },
  ]
    .filter(({ value }) => value !== undefined && value !== null && value !== '')
    .map(({ label, value }) => ({ label, value: formatDetailValue(value) }));

  const hasMetadata = metadataItems.length > 0 || extraMetadata.length > 0;

  const handleShareReceipt = async () => {
    if (!modalTransaction) {
      return;
    }

    setShareFeedback(null);
    setIsSharing(true);

    try {
      const result = await shareTransactionReceipt({
        transaction: modalTransaction,
      });

      if (result) {
        setShareFeedback(result);
      }
    } finally {
      setIsSharing(false);
    }
  };

  const handleBackdropClick = (event) => {
    if (event.target === event.currentTarget) {
      onClose?.();
    }
  };

  const renderDetails = (items) => (
    <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {items.map(({ label, value }, index) => (
        <div key={`${label}-${index}`} className="rounded-lg border border-gray-200 p-4">
          <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">{label}</dt>
          <dd className="mt-1 text-sm text-gray-900 break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );

  return (
    <div
      className="fixed pt-20 md:pt-10 inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
      role="dialog"
      aria-modal="true"
      onClick={handleBackdropClick}
    >
      <div className="flex w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-gray-200 px-6 py-5">
          <div>
            <h3 className="text-lg font-semibold text-[#1a365d]">Transaction Details</h3>
            <p className="mt-1 text-sm text-gray-500">{modalTransaction.reason}</p>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge status={modalTransaction.status} intent={modalTransaction.statusGroup} />
            <button
              type="button"
              onClick={handleShareReceipt}
              disabled={isSharing}
              aria-label="Share receipt"
              aria-busy={isSharing}
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#D61F7E] text-white transition-colors hover:bg-[#c01873] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M17 22C16.1667 22 15.4583 21.7083 14.875 21.125C14.2917 20.5417 14 19.8333 14 19C14 18.9 14.025 18.6667 14.075 18.3L7.05 14.2C6.78333 14.45 6.475 14.646 6.125 14.788C5.775 14.93 5.4 15.0007 5 15C4.16667 15 3.45833 14.7083 2.875 14.125C2.29167 13.5417 2 12.8333 2 12C2 11.1667 2.29167 10.4583 2.875 9.875C3.45833 9.29167 4.16667 9 5 9C5.4 9 5.775 9.071 6.125 9.213C6.475 9.355 6.78333 9.55067 7.05 9.8L14.075 5.7C14.0417 5.58333 14.021 5.471 14.013 5.363C14.005 5.255 14.0007 5.134 14 5C14 4.16667 14.2917 3.45833 14.875 2.875C15.4583 2.29167 16.1667 2 17 2C17.8333 2 18.5417 2.29167 19.125 2.875C19.7083 3.45833 20 4.16667 20 5C20 5.83333 19.7083 6.54167 19.125 7.125C18.5417 7.70833 17.8333 8 17 8C16.6 8 16.225 7.929 15.875 7.787C15.525 7.645 15.2167 7.44933 14.95 7.2L7.925 11.3C7.95833 11.4167 7.97933 11.5293 7.988 11.638C7.99667 11.7467 8.00067 11.8673 8 12C7.99933 12.1327 7.99533 12.2537 7.988 12.363C7.98067 12.4723 7.95967 12.5847 7.925 12.7L14.95 16.8C15.2167 16.55 15.525 16.3543 15.875 16.213C16.225 16.0717 16.6 16.0007 17 16C17.8333 16 18.5417 16.2917 19.125 16.875C19.7083 17.4583 20 18.1667 20 19C20 19.8333 19.7083 20.5417 19.125 21.125C18.5417 21.7083 17.8333 22 17 22Z" fill="white" />
              </svg>
              {isSharing ? <span className="sr-only">Preparing receipt...</span> : null}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
              aria-label="Close details"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {shareFeedback?.message && (
          <p className={`px-6 pt-3 text-sm ${shareFeedback.type === 'error' ? 'text-red-600' : 'text-gray-600'}`}>
            {shareFeedback.message}
          </p>
        )}

        <div className="max-h-[80vh] overflow-y-auto px-6 py-6">
          {summaryItems.length > 0 && (
            <section className="space-y-4">
              <h4 className="text-sm font-semibold uppercase tracking-wide text-gray-500">Summary</h4>
              {renderDetails(summaryItems)}
            </section>
          )}

          {(modalTransaction.paymentProofUrl || modalTransaction.paymentProofName) && (
            <section className="mt-8 space-y-4">
              <h4 className="text-sm font-semibold uppercase tracking-wide text-gray-500">Payment Proof</h4>
              <div className="space-y-2 rounded-lg border border-gray-200 p-4">
                <PaymentProofPreview
                  url={modalTransaction.paymentProofUrl}
                  name="Downloaded Payment Proof"
                />
                {/* {modalTransaction.paymentProofName && (
                  <p className="text-sm text-gray-600 break-words">{modalTransaction.paymentProofName}</p>
                )} */}
              </div>
            </section>
          )}

          {/* {paymentItems.length > 0 && (
            <section className="mt-8 space-y-4">
              <h4 className="text-sm font-semibold uppercase tracking-wide text-gray-500">Payment Details</h4>
              {renderDetails(paymentItems)}
            </section>
          )} */}

          {deliveryItems.length > 0 && (
            <section className="mt-8 space-y-4">
              <h4 className="text-sm font-semibold uppercase tracking-wide text-gray-500">Delivery Details</h4>
              {renderDetails(deliveryItems)}
            </section>
          )}

          {/* {hasMetadata && (
            <section className="mt-8 space-y-4">
              <h4 className="text-sm font-semibold uppercase tracking-wide text-gray-500">Metadata</h4>
              {renderDetails([...metadataItems, ...extraMetadata])}
            </section>
          )} */}
        </div>
      </div>
    </div>
  );
}

// Pagination hook
function usePagination(data, itemsPerPage = 10) {
  const [currentPage, setCurrentPage] = useState(1);

  const paginationData = useMemo(() => {
    const totalPages = Math.max(1, Math.ceil(data.length / itemsPerPage));
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const currentData = data.slice(startIndex, endIndex);
    // const {   data: apiTransactions,  loading,  error, } = useGet("/api/transactions/"); // auto prepends baseURL 

    return {
      currentData,
      currentPage,
      totalPages,
      totalItems: data.length,
      hasNext: currentPage < totalPages,
      hasPrev: currentPage > 1,
    };
  }, [data, currentPage, itemsPerPage]);

  useEffect(() => {
    const totalPages = Math.max(1, Math.ceil(data.length / itemsPerPage));

    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [data, itemsPerPage, currentPage]);

  const goToPage = (page) => {
    if (page >= 1 && page <= paginationData.totalPages) {
      setCurrentPage(page);
    }
  };

  return {
    ...paginationData,
    goToPage,
    nextPage: () => goToPage(currentPage + 1),
    prevPage: () => goToPage(currentPage - 1),
  };
}

export default function TransactionHistory() {
  const [activeTab, setActiveTab] = useState('All');
  const [selectedTransactions, setSelectedTransactions] = useState(new Set());
  const [searchTerm, setSearchTerm] = useState('');
  const [detailModalTransaction, setDetailModalTransaction] = useState(null);
  const [tableShareFeedback, setTableShareFeedback] = useState(null);
  const [tableShareLoadingId, setTableShareLoadingId] = useState(null);
  const tabRefs = useRef([]);
  const [indicatorStyle, setIndicatorStyle] = useState({ width: 0, left: 0 });
  const { data: transactionsData, loading, error } = useGet('/api/transactions/');

  const openTransactionDetails = useCallback((transaction) => {
    setDetailModalTransaction(transaction);
  }, []);

  const handleShareTransaction = useCallback(async (transaction, event) => {
    event?.stopPropagation?.();
    event?.preventDefault?.();

    if (!transaction) {
      return;
    }

    setTableShareFeedback(null);
    setTableShareLoadingId(transaction.id);

    try {
      const result = await shareTransactionReceipt({ transaction });
      if (result) {
        const detailSuffix = transaction?.id ? ` (ID: ${transaction.id})` : '';
        setTableShareFeedback({
          ...result,
          id: transaction.id,
          message: `${result.message}${detailSuffix}`.trim(),
        });
      }
    } finally {
      setTableShareLoadingId(null);
    }
  }, []);

  const transactions = useMemo(() => {
    const list = getTransactionList(transactionsData);
    if (!Array.isArray(list)) {
      return [];
    }

    return list.map((item, index) => buildTransactionModel(item, index));
  }, [transactionsData]);

  const updateIndicator = useCallback(() => {
    const activeIndex = TABS.indexOf(activeTab);
    const activeElement = tabRefs.current[activeIndex];

    if (activeElement) {
      const { offsetWidth, offsetLeft } = activeElement;
      setIndicatorStyle({ width: offsetWidth, left: offsetLeft });
    }
  }, [activeTab]);

  useEffect(() => {
    updateIndicator();

    if (typeof window === 'undefined') {
      return undefined;
    }

    const handleResize = () => updateIndicator();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [updateIndicator]);

  useEffect(() => {
    if (!tableShareFeedback) {
      return undefined;
    }

    const timer = setTimeout(() => setTableShareFeedback(null), 5000);
    return () => clearTimeout(timer);
  }, [tableShareFeedback]);

  // Filter transactions based on active tab
  const filteredTransactions = useMemo(() => {
    const byStatus = filterTransactionsByStatus(transactions, activeTab);

    if (!searchTerm.trim()) {
      return byStatus;
    }

    const lowerSearch = searchTerm.trim().toLowerCase();

    return byStatus.filter((transaction) => {
      const fieldsToSearch = [
        transaction.reason,
        transaction.beneficiary,
        transaction.amount,
        transaction.date,
        transaction.status,
        transaction.country,
      ];

      return fieldsToSearch.some((field) =>
        String(field).toLowerCase().includes(lowerSearch)
      );
    });
  }, [activeTab, searchTerm, transactions]);

  // const filteredTransactions = useMemo(() => {
  //   return filterTransactionsByStatus(apiTransactions || [], activeTab);
  // }, [apiTransactions, activeTab]);


  const pagination = usePagination(filteredTransactions, 10);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSelectedTransactions(new Set()); // Clear selections when changing tabs
  };

  const handleSelectTransaction = (id, checked) => {
    const newSelected = new Set(selectedTransactions);
    if (checked) {
      newSelected.add(id);
    } else {
      newSelected.delete(id);
    }
    setSelectedTransactions(newSelected);
  };

  const allCurrentSelected = pagination.currentData.length > 0 &&
    pagination.currentData.every(t => selectedTransactions.has(t.id));

  const isFilteredView = activeTab !== 'All' || Boolean(searchTerm.trim());
  const showEmptyState = !loading && !error && pagination.currentData.length === 0;
  const showLoader = loading;

  return (
    <div className="bg-white flex flex-col w-full md:p-4 pt-12 rounded-lg overflow-x-hidden">
      <div className="w-full overflow-x-hidden">
        {showLoader && <Loader />}
        {/* Header */}
        <div className="flex flex-col justify-between w-full sm:flex-row sm:items-center gap-4 mb-6">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold md:pt-6 pt-8 text-[var(--primary-color)]">
            Transaction History
          </h2>
          <div className="relative mt-8 flex group w-full sm:w-auto">
            <Search className="absolute left-1 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 transition-transform duration-200 group-focus-within:scale-110" />
            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search transactions"
              className="w-full px-6 sm:min-w-[280px] md:min-w-[320px] lg:min-w-[380px] py-2 border border-gray-200 rounded-md text-sm text-gray-700 transition-all duration-200 transform focus:outline-none focus:ring-2 focus:ring-[var(--primary-color)] focus:border-transparent focus:shadow-lg focus:-translate-y-0.5 focus:scale-[1.02]"
            />
          </div>
        </div>

        {/* Tabs and Download Button */}
        <div className="flex justify-between flex-col md:flex-row lg:items-center gap-4 mb-6 md:border-b border-gray-300 pb-3">
          {/* Tabs */}
          <div className="relative overflow-x-auto">
            <div className="flex gap-4 sm:gap-6 lg:gap-8 text-sm pb-3 min-w-max">
              <span
                className="pointer-events-none absolute bottom-0 h-1 rounded-full bg-[#e53e3e] transition-all duration-300 ease-out"
                style={{
                  width: indicatorStyle.width,
                  transform: `translateX(${indicatorStyle.left}px)`,
                  opacity: indicatorStyle.width ? 1 : 0,
                }}
              />
              {TABS.map((tab, index) => (
                <button
                  key={tab}
                  type="button"
                  ref={(element) => {
                    tabRefs.current[index] = element;
                  }}
                  onClick={() => handleTabChange(tab)}
                  className={`relative px-2 sm:px-4 pb-3 text-sm font-medium transition-colors duration-200 whitespace-nowrap ${activeTab === tab
                    ? "text-[#1a365d]"
                    : "text-gray-500 hover:text-[#1a365d]"
                    }`}
                  aria-pressed={activeTab === tab}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* Download Button */}
          <NavLink to="download" className="w-auto">
            <button className="w-full lg:w-auto bg-[var(--primary-color)] cursor-pointer text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2 hover:bg-[#2d4a6b] transition-colors whitespace-nowrap">
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Download Statement</span>
              <span className="sm:hidden">Download</span>
            </button>
          </NavLink>
        </div>

        {tableShareFeedback?.message && (
          <div
            className={`mb-4 rounded-lg border px-4 py-2 text-sm ${tableShareFeedback.type === 'error'
              ? 'border-red-200 bg-red-50 text-red-700'
              : tableShareFeedback.type === 'info'
                ? 'border-blue-200 bg-blue-50 text-blue-700'
                : 'border-green-200 bg-green-50 text-green-700'
              }`}
          >
            {tableShareFeedback.message}
          </div>
        )}

        {/* Show filtered results count */}
        {activeTab !== "All" && (
          <div className="mb-4 text-sm text-gray-600">
            Showing {filteredTransactions.length} {activeTab.toLowerCase()}{" "}
            {filteredTransactions.length === 1 ? "transaction" : "transactions"}
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 text-sm text-red-600 bg-red-50 rounded-md border border-red-200">
            Error loading transactions: {error}
          </div>
        )}
        {/* Table - Desktop View */}
        <div className="hidden lg:block w-full overflow-x-auto mb-12">
          <div className="min-w-full inline-block align-middle">
            <div className="overflow-hidden">
              <table className="min-w-full text-sm table-fixed">

                <thead>
                  <tr className="border-b border-gray-200 text-black-700 text-left font-[600]">
                    <th className="py-3 px-3 w-32">Transaction ID</th>
                    <th className="py-3 px-3 w-28">Type</th>
                    <th className="py-3 px-3 w-36">Sender</th>
                    <th className="py-3 px-3 w-32">Amount Sent</th>
                    <th className="py-3 px-3 w-36">Beneficiary</th>
                    <th className="py-3 px-3 w-32">Amount Received</th>
                    <th className="py-3 px-3 w-24">Date</th>
                    <th className="py-3 px-3 w-24">Status</th>
                    <th className="py-3 px-3 w-28">Receipt</th>
                  </tr>
                </thead>
                <tbody>
                  {pagination.currentData.map((transaction, index) => {
                    // Create tooltip text for compound fields
                    const amountSentTooltip = `${transaction.currency_from || ''} ${transaction.amount}`.trim();
                    const amountReceivedTooltip = `${transaction.currency_to || ''} ${transaction.amountReceived} (R:${transaction.exchange_rate})`.trim();

                    return (
                      <tr
                        key={transaction.id}
                        className={`${index % 2 === 0 ? "bg-white" : "bg-gray-50"} 
          border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors`}
                        onClick={() => openTransactionDetails(transaction)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault();
                            openTransactionDetails(transaction);
                          }
                        }}
                      >
                        {/* Transaction ID */}
                        <td
                          className="py-3 px-3 truncate max-w-0 text-black-400"
                          title={transaction.id}
                        >
                          {transaction.id}
                        </td>

                        {/* Type */}
                        <td
                          className="py-3 px-3 truncate max-w-0 text-black-400"
                          title={transaction.reason}
                        >
                          {transaction.reason}
                        </td>

                        {/* Sender */}
                        <td
                          className="py-3 px-3 max-w-0"
                          title={transaction.sender}
                        >
                          <div className="flex items-center gap-1 truncate">
                            <CountryFlag country={transaction.country} />
                            <span className="text-black-400 truncate">{transaction.sender}</span>
                          </div>
                        </td>

                        {/* Amount Sent */}
                        <td
                          className="py-3 px-3 text-black-400 truncate max-w-0"
                          title={amountSentTooltip}
                        >
                          {transaction.currency_from && `${transaction.currency_from} `}
                          {transaction.amount}
                        </td>

                        {/* Beneficiary */}
                        <td
                          className="py-3 px-3 max-w-0"
                          title={transaction.beneficiary}
                        >
                          <div className="flex items-center gap-1 truncate">
                            <CountryFlag country={transaction.countryReceived} />
                            <span className="text-black-400 truncate">{transaction.beneficiary}</span>
                          </div>
                        </td>

                        {/* Amount Received */}
                        <td
                          className="py-3 px-3 text-black-400 truncate max-w-0"
                          title={amountReceivedTooltip}
                        >
                          {transaction.currency_to && `${transaction.currency_to} `}
                          {transaction.amountReceived} (R:{transaction.exchange_rate})
                        </td>

                        {/* Date */}
                        <td
                          className="py-3 px-3 text-black-400 whitespace-nowrap"
                          title={transaction.date}
                        >
                          {transaction.date}
                        </td>

                        {/* Status */}
                        <td
                          className="py-3 px-3"
                          title={transaction.status}
                        >
                          <StatusBadge status={transaction.status} intent={transaction.statusGroup} />
                        </td>

                        {/* Receipt button */}
                        <td className="py-3 px-3">
                          <button
                            type="button"
                            onClick={(event) => handleShareTransaction(transaction, event)}
                            disabled={tableShareLoadingId === transaction.id}
                            onKeyDown={(event) => event.stopPropagation()}
                            aria-label={`Share receipt for ${transaction.reason}`}
                            className="flex items-center gap-1 rounded-lg border border-[#D61F7E] px-2 py-1 text-xs font-medium text-[#D61F7E] transition-colors hover:bg-[#D61F7E] hover:text-white disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap"
                          >
                            <Share2 className="h-3 w-3" />
                            <span className="hidden xl:inline">
                              {tableShareLoadingId === transaction.id ? 'Sharing...' : 'Share'}
                            </span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Mobile Card View */}
        <div className="lg:hidden w-full max-w-full flex flex-col justify-center space-y-4 pb-6">
          {showEmptyState ? (
            <div className="py-12 text-center text-gray-500">
              <div className="flex flex-col items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                  <Search className="w-6 h-6" />
                </div>
                <p className="text-base font-medium">No transactions found</p>
                <p className="text-sm text-gray-400 max-w-xs">
                  Try adjusting your search or switching tabs to see more transactions.
                </p>
                {isFilteredView && (
                  <button
                    onClick={() => {
                      setSearchTerm('');
                      setActiveTab('All');
                    }}
                    className="mt-2 py-1.5 text-sm font-medium text-[var(--primary-color)] border border-[var(--primary-color)] rounded-md transition duration-200 transform hover:bg-[var(--primary-color)] hover:text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--primary-color)]"
                  >
                    Reset filters
                  </button>
                )}
              </div>
            </div>
          ) : (
            pagination.currentData.map((transaction) => (
              <div
                key={transaction.id}
                onClick={() => openTransactionDetails(transaction)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    openTransactionDetails(transaction);
                  }
                }}
                role="button"
                tabIndex={0}
                className="bg-white border-b border-gray-200 py-4 hover:shadow-md transition-shadow cursor-pointer"
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <p className="font-semibold text-gray-900">{transaction.id}</p>
                    <p className="font-semibold text-gray-900">{transaction.reason}</p>
                    <p className="text-xs text-gray-500 mt-1">{transaction.date}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(event) => handleShareTransaction(transaction, event)}
                      disabled={tableShareLoadingId === transaction.id}
                      onKeyDown={(event) => event.stopPropagation()}
                      aria-label={`Share receipt for ${transaction.reason}`}
                      aria-busy={tableShareLoadingId === transaction.id}
                      className="rounded-full border border-[#D61F7E] p-2 text-[#D61F7E] transition-colors hover:bg-[#D61F7E] hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {tableShareLoadingId === transaction.id ? (
                        <span className="text-xs font-semibold">...</span>
                      ) : (
                        <Share2 className="h-4 w-4" />
                      )}
                      <span className="sr-only">
                        {tableShareLoadingId === transaction.id ? 'Preparing receipt...' : 'Share receipt'}
                      </span>
                    </button>
                    <StatusBadge status={transaction.status} intent={transaction.statusGroup} />
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">From:</span>
                    <div className="flex font-bold items-center gap-1">
                      <CountryFlag country={transaction.country} />
                      <span className="font-medium">{transaction.sender}</span>
                    </div>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-gray-600">Amount Sent:</span>
                    <span className="font-bold">
                      {transaction.currency_from && `${transaction.currency_from} `}
                      {transaction.amount}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-gray-600">To:</span>
                    <div className="flex items-center font-bold gap-1">
                      <CountryFlag country={transaction.countryReceived} />
                      <span className="font-medium">{transaction.beneficiary}</span>
                    </div>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-gray-600">Amount Received:</span>
                    <span className="font-bold">
                      {transaction.currency_to && `${transaction.currency_to} `}
                      {transaction.amountReceived} (R:{transaction.exchange_rate})
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Improved Pagination */}
        {!showEmptyState && pagination.totalPages > 1 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6">
            {/* Page indicator */}
            <div className="text-sm text-gray-600">
              Page {pagination.currentPage} of {pagination.totalPages}
            </div>

            {/* Pagination controls */}
            <div className="flex items-center gap-1 sm:gap-2">
              {/* First page */}
              <button
                onClick={() => pagination.goToPage(1)}
                disabled={pagination.currentPage === 1}
                className={`p-2 text-sm ${pagination.currentPage === 1
                  ? "text-gray-400 cursor-not-allowed"
                  : "text-gray-600 hover:text-gray-900"
                  }`}
                aria-label="First page"
              >
                &laquo;
              </button>

              {/* Previous */}
              <button
                onClick={() => pagination.goToPage(pagination.currentPage - 1)}
                disabled={pagination.currentPage === 1}
                className={`p-2 text-sm ${pagination.currentPage === 1
                  ? "text-gray-400 cursor-not-allowed"
                  : "text-gray-600 hover:text-gray-900"
                  }`}
                aria-label="Previous page"
              >
                ‹
              </button>

              {/* Page numbers */}
              {(() => {
                const maxVisible = 5;
                let startPage = Math.max(1, pagination.currentPage - Math.floor(maxVisible / 2));
                let endPage = Math.min(pagination.totalPages, startPage + maxVisible - 1);

                if (endPage - startPage < maxVisible - 1) {
                  startPage = Math.max(1, endPage - maxVisible + 1);
                }

                return Array.from({ length: endPage - startPage + 1 }, (_, i) => startPage + i).map((pageNumber) => (
                  <button
                    key={pageNumber}
                    onClick={() => pagination.goToPage(pageNumber)}
                    className={`px-3 py-1 text-sm rounded transition-colors ${pagination.currentPage === pageNumber
                      ? "bg-[var(--primary-color)] text-white font-semibold"
                      : "text-gray-600 hover:bg-gray-100"
                      }`}
                  >
                    {pageNumber}
                  </button>
                ));
              })()}

              {/* Next */}
              <button
                onClick={() => pagination.goToPage(pagination.currentPage + 1)}
                disabled={pagination.currentPage === pagination.totalPages}
                className={`p-2 text-sm ${pagination.currentPage === pagination.totalPages
                  ? "text-gray-400 cursor-not-allowed"
                  : "text-gray-600 hover:text-gray-900"
                  }`}
                aria-label="Next page"
              >
                ›
              </button>

              {/* Last page */}
              <button
                onClick={() => pagination.goToPage(pagination.totalPages)}
                disabled={pagination.currentPage === pagination.totalPages}
                className={`p-2 text-sm ${pagination.currentPage === pagination.totalPages
                  ? "text-gray-400 cursor-not-allowed"
                  : "text-gray-600 hover:text-gray-900"
                  }`}
                aria-label="Last page"
              >
                &raquo;
              </button>
            </div>
          </div>
        )}

        <Outlet />
        {detailModalTransaction && (
          <TransactionDetailsModal
            transaction={detailModalTransaction}
            onClose={() => setDetailModalTransaction(null)}
          />
        )}
      </div>
    </div>
  );
}