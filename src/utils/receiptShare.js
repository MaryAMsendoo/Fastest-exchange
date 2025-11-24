import html2canvas from 'html2canvas';
// import { jsPDF } from 'jspdf'; // PDF export disabled; keeping only image sharing

const RECEIPT_STYLE_BLOCK = `
                * { box-sizing: border-box; }
                body { margin: 0; font-family: 'Inter', Arial, sans-serif; background: #f5f7ff; color: #0b1c39; padding: 24px; }
                .receipt-wrapper { max-width: 720px; margin: 0 auto; }
                .receipt-card {
                        background: #ffffff;
                        border-radius: 28px;
                        border: 1px solid #e6ecfb;
                        box-shadow: 0 18px 45px rgba(11, 28, 57, 0.12);
                        padding: 32px;
                }
                .brand-row { display: flex; align-items: center; justify-content: center; gap: 16px; margin-bottom: 24px; text-align: center; }
                .brand-row img { width: 262px; height: 32px; object-fit: contain; }
                .brand-text h1 { margin: 0; font-size: 20px; font-weight: 700; color: #002861; }
                .brand-text p { margin: 4px 0 0; font-size: 14px; color: #6a789b; }
                .meta-grid { display: grid; gap: 16px; grid-template-columns: repeat(2, 1fr); margin-bottom: 24px; }
                .meta-item { background: #f4f6ff; border: 1px solid #dbe3fa; border-radius: 18px; padding: 16px; }
                .meta-item span { display: block; font-size: 12px; letter-spacing: 0.2em; text-transform: uppercase; color: #6c7aa6; }
                .meta-item strong { display: block; margin-top: 8px; font-size: 16px; color: #0b1c39; }
                .currency-bridge { display: flex; align-items: center; justify-content: center; gap: 32px; margin: 24px 0; }
                .currency-badge { width: 72px; height: 72px; border-radius: 50%; background: linear-gradient(145deg, #ffffff, #edf2ff); border: 1px solid #dbe3fa; display: flex; align-items: center; justify-content: center; box-shadow: inset 0 4px 12px rgba(17, 32, 74, 0.08); }
                .currency-badge img { width: 70%; height: 70%; object-fit: contain; }
                .currency-badge--fallback { font-size: 14px; font-weight: 600; color: #0b1c39; text-transform: uppercase; }
                .exchange-icon { font-size: 28px; color: #d61f7e; }
                .amount-section { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); margin-bottom: 24px; }
                .amount-card { border: 1px solid #dbe3fa; border-radius: 20px; padding: 20px 24px; background: #f4f6ff; box-shadow: 0 12px 30px rgba(11, 28, 57, 0.08); }
                .amount-card span { display: block; font-size: 12px; letter-spacing: 0.2em; text-transform: uppercase; color: #6c7aa6; }
                .amount-card strong { display: block; margin-top: 12px; font-size: 22px; color: #002861; }
                .info-grid { border-top: 1px solid #e6ecfb; padding-top: 24px; margin-top: 12px; }
                .info-grid h2 { font-size: 16px; color: #002861; margin-bottom: 16px; }
                .info-row { display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-bottom: 1px solid #eef2ff; }
                .info-row:last-of-type { border-bottom: none; }
                .info-label { font-size: 12px; text-transform: uppercase; letter-spacing: 0.18em; color: #6c7aa6; }
                .info-value { font-size: 15px; font-weight: 600; color: #0b1c39; text-align: right; }
                .note-section { background: #f4f6ff; border: 1px solid #dbe3fa; border-radius: 18px; padding: 20px; margin-bottom: 24px; }
                .note-section h2 { font-size: 14px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: #002861; margin: 0 0 12px 0; }
                .note-content { font-size: 15px; font-weight: 700; color: #0b1c39; line-height: 1.6; white-space: pre-wrap; word-wrap: break-word; }
                .footer-note { margin-top: 28px; border-top: 1px dashed #dbe3fa; padding-top: 18px; font-size: 13px; color: #6a789b; line-height: 1.6; }
                @media (max-width: 480px) {
                        .receipt-card { padding: 24px; }
                        .meta-grid { grid-template-columns: 1fr; }
                        .currency-bridge { gap: 16px; }
                        .currency-badge { width: 60px; height: 60px; }
                        .info-row { flex-direction: column; align-items: flex-start; gap: 6px; }
                        .info-value { text-align: left; }
                }
`;

export const formatAmount = (amount, decimals = 2) => {
  if (amount === null || amount === undefined || amount === '') return '0.00';

  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;

  if (Number.isNaN(numAmount) || !Number.isFinite(numAmount)) return '0.00';

  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(numAmount);
};

export const formatDateTime = (value) => {
  if (!value) {
    return new Date().toLocaleString();
  }

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? String(value) : parsed.toLocaleString();
};

export const formatStatus = (status, fallback = 'Pending') => {
  if (!status) {
    return fallback;
  }

  const readable = status.toString().replace(/[_-]+/g, ' ').trim();
  if (readable.length === 0) {
    return fallback;
  }

  return readable
    .split(' ')
    .map((word) => (word ? word.charAt(0).toUpperCase() + word.slice(1).toLowerCase() : ''))
    .join(' ');
};

export const sanitizeValue = (value) => {
  if (value === null || value === undefined) {
    return 'N/A';
  }

  const trimmed = typeof value === 'string' ? value.trim() : value;
  if (trimmed === '') {
    return 'N/A';
  }

  return String(trimmed);
};

export const buildCurrencyBadge = (code, icon) => {
  const currencyCode = (code || '').toString().toUpperCase();
  if (icon) {
    return `<div class="currency-badge"><img src="${icon}" alt="${currencyCode} icon" /></div>`;
  }

  return `<div class="currency-badge currency-badge--fallback">${currencyCode || 'N/A'}</div>`;
};

export const buildReceiptInnerMarkup = ({
  brandLogo,
  transactionIdValue,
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
  senderName,
  senderPhone,
  senderAddress,
  recipientBankName,
  transferTaxesValue,
  noteValue
}) => `
        <div class="receipt-wrapper">
            <div class="receipt-card">
                <div class="brand-row">
                    <img src="${brandLogo}" alt="Fastest Exchange logo" />
                    <div class="brand-text">
                        <p>Transaction receipt</p>
                    </div>
                </div>

                <div class="meta-grid">
                    <div class="meta-item">
                        <span>Transaction ID</span>
                        <strong>${sanitizeValue(transactionIdValue)}</strong>
                    </div>
                    <div class="meta-item">
                        <span>Status</span>
                        <strong>${sanitizeValue(statusLabel)}</strong>
                    </div>
                    <div class="meta-item">
                        <span>Progress</span>
                        <strong>${sanitizeValue(currentStepLabel)}</strong>
                    </div>
                    <div class="meta-item">
                        <span>Created</span>
                        <strong>${sanitizeValue(createdAtValue)}</strong>
                    </div>
                </div>

                ${noteValue && noteValue !== 'N/A' ? `
                <div class="note-section">
                    <h2>Note</h2>
                    <div class="note-content">${sanitizeValue(noteValue)}</div>
                </div>
                ` : ''}

                <!-- ADD NEW SENDER AND RECIPIENT DETAILS SECTION -->
                <div class="info-grid">
                    <h2>Sender Details</h2>
                    <div class="info-row">
                        <span class="info-label">Sender</span>
                        <span class="info-value">${sanitizeValue(senderName)}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">Sender Phone Number</span>
                        <span class="info-value">${sanitizeValue(senderPhone)}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">Sender Address</span>
                        <span class="info-value">${sanitizeValue(senderAddress)}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">Recipient Bank</span>
                        <span class="info-value">${sanitizeValue(recipientBankName)}</span>
                    </div>
                </div>

                <div class="currency-bridge">
                    ${sendingBadge}
                    <div class="exchange-icon">&rarr;</div>
                    ${receivingBadge}
                </div>

                <div class="amount-section">
                    <div class="amount-card">
                        <span>You are sending</span>
                        <strong>${sanitizeValue(amountSendingValue)}</strong>
                    </div>
                    <div class="amount-card">
                        <span>They will receive</span>
                        <strong>${sanitizeValue(amountReceivingValue)}</strong>
                    </div>
                </div>

                <div class="meta-grid">
                    <div class="meta-item">
                        <span>Exchange rate</span>
                        <strong>${sanitizeValue(exchangeRateValue)}</strong>
                    </div>
                    <div class="meta-item">
                        <span>Fees</span>
                        <strong>${sanitizeValue(feesValue)}</strong>
                    </div>
                    <div class="meta-item">
                        <span>Transfer Taxes</span>
                        <strong>${sanitizeValue(transferTaxesValue)}</strong>
                    </div>
                    <div class="meta-item">
                        <span>Total debited</span>
                        <strong>${sanitizeValue(totalDebitedValue)}</strong>
                    </div>
                    <div class="meta-item">
                        <span>Payment method</span>
                        <strong>${sanitizeValue(paymentMethodValue)}</strong>
                    </div>
                </div>

                <div class="info-grid">
                    <h2>Recipient details</h2>
                    ${deliveryRowsMarkup}
                </div>

                <div class="meta-grid" style="margin-top: 24px;">
                    <div class="meta-item">
                        <span>Estimated completion</span>
                        <strong>${sanitizeValue(estimatedCompletionValue)}</strong>
                    </div>
                </div>

                <div class="footer-note">
                    <p>Receipt generated on ${sanitizeValue(shareTimestampValue)}.</p>
                    <p>Thank you for choosing Fastest Exchange. For support contact support@fastest.exchange.</p>
                </div>
            </div>
        </div>
    `;

export const buildReceiptHtmlDocument = (innerMarkup) => `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Fastest Exchange Receipt</title>
    <style>${RECEIPT_STYLE_BLOCK}</style>
</head>
<body>
    ${innerMarkup}
</body>
</html>`;

export const buildReceiptPlainText = ({
  transactionIdValue,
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
  deliveryFieldsData,
  shareTimestampValue,
  senderName,
  senderPhone,
  senderAddress,
  recipientBankName,
  transferTaxesValue,
  noteValue
}) => {
  const lines = [
    'Fastest Exchange Receipt',
    `Transaction ID: ${sanitizeValue(transactionIdValue)}`,
    `Status: ${sanitizeValue(statusLabel)}`,
    `Progress: ${sanitizeValue(currentStepLabel)}`,
    `Created: ${sanitizeValue(createdAtValue)}`,
    '',
    'Sender Details:',
    `Sender: ${sanitizeValue(senderName)}`,
    `Sender Phone Number: ${sanitizeValue(senderPhone)}`,
    `Sender Address: ${sanitizeValue(senderAddress)}`,
    `Recipient Bank: ${sanitizeValue(recipientBankName)}`,
    '',
    'Transaction Details:',
    `Amount Sent: ${sanitizeValue(amountSendingValue)}`,
    `Amount Received: ${sanitizeValue(amountReceivingValue)}`,
    `Exchange Rate: ${sanitizeValue(exchangeRateValue)}`,
    `Fees: ${sanitizeValue(feesValue)}`,
    `Transfer Taxes: ${sanitizeValue(transferTaxesValue)}`,
    `Total Debited: ${sanitizeValue(totalDebitedValue)}`,
    `Payment Method: ${sanitizeValue(paymentMethodValue)}`,
    `Estimated Completion: ${sanitizeValue(estimatedCompletionValue)}`,
    `Receipt Generated: ${sanitizeValue(shareTimestampValue)}`,
    '',
    'Recipient Details:',
  ];

  deliveryFieldsData.forEach((field) => {
    lines.push(`- ${sanitizeValue(field.label)}: ${sanitizeValue(field.value)}`);
  });

  if (noteValue && noteValue !== 'N/A') {
    lines.push('', 'Note:', sanitizeValue(noteValue));
  }

  lines.push('', 'Thank you for choosing Fastest Exchange.');
  return lines.join('\n');
};

const mountReceiptPreview = (innerMarkup) => {
  if (typeof document === 'undefined') {
    return { container: null, element: null };
  }

  const container = document.createElement('div');
  container.style.cssText = 'position: fixed; top: -10000px; left: -10000px; width: 900px; opacity: 0; pointer-events: none; z-index: -1;';
  container.innerHTML = `<style>${RECEIPT_STYLE_BLOCK}</style>${innerMarkup}`;
  document.body.appendChild(container);

  const receiptElement = container.querySelector('.receipt-card') || container;
  return { container, element: receiptElement };
};

const cleanupReceiptPreview = (container) => {
  if (container?.parentNode) {
    container.parentNode.removeChild(container);
  }
};

const createFile = (blob, name, type) => {
  try {
    return new File([blob], name, { type });
  } catch (error) {
    const fallback = blob;
    fallback.name = name;
    fallback.type = type;
    return fallback;
  }
};

const createImageAndPdf = async (element, filenamePrefix) => {
  if (!element) {
    throw new Error('Receipt preview element unavailable.');
  }

  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: '#ffffff',
  });

  const dataUrl = canvas.toDataURL('image/png');
  const imageBlob = await (await fetch(dataUrl)).blob();
  const imageFile = createFile(imageBlob, `${filenamePrefix}.png`, 'image/png');
  // PDF export disabled; only return image assets for sharing.
  return { canvas, dataUrl, imageBlob, imageFile };
};

const downloadBlob = (blob, filename) => {
  if (!blob || typeof window === 'undefined') {
    return;
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

const toFilenameSegment = (value) => {
  if (!value || typeof value !== 'string') {
    return '';
  }

  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
};

export const buildReceiptFilenamePrefix = (identifier) => {
  const candidate = sanitizeValue(identifier);
  if (!candidate || candidate === 'N/A') {
    return 'fastest-exchange-receipt';
  }

  const segment = toFilenameSegment(candidate);
  if (!segment) {
    return 'fastest-exchange-receipt';
  }

  return `fastest-exchange-receipt-${segment}`;
};

export const shareReceiptContent = async ({
  receiptInnerMarkup,
  receiptHtmlDocument,
  receiptPlainText,
  shareTimestampValue,
  onShare,
  filenamePrefix = 'fastest-exchange-receipt',
  shareTitle = 'Fastest Exchange Receipt',
  shareText = 'Transaction receipt from Fastest Exchange.',
}) => {
  const safePrefix = toFilenameSegment(filenamePrefix) || 'fastest-exchange-receipt';
  const { container, element } = mountReceiptPreview(receiptInnerMarkup);

  try {
    const { imageBlob, imageFile } = await createImageAndPdf(element, safePrefix);

    if (typeof onShare === 'function') {
      await onShare({
        html: receiptHtmlDocument,
        text: receiptPlainText,
        imageBlob,
        imageFile,
        shareTimestamp: shareTimestampValue,
      });
      return { type: 'success', message: 'Receipt shared successfully.' };
    }

    const canUseNavigator = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

    if (canUseNavigator) {
      const shareFiles = [];
      if (navigator.canShare && navigator.canShare({ files: [imageFile] })) {
        shareFiles.push(imageFile);
      }

      if (shareFiles.length > 0) {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          files: shareFiles,
        });
        return { type: 'success', message: 'Receipt shared as image.' };
      }

      await navigator.share({
        title: shareTitle,
        text: receiptPlainText,
      });
      return { type: 'success', message: 'Receipt shared successfully.' };
    }

    downloadBlob(imageBlob, `${safePrefix}.png`);

    if (typeof window !== 'undefined') {
      const newWindow = window.open('', '_blank', 'noopener,noreferrer');
      if (newWindow) {
        newWindow.document.write(receiptHtmlDocument);
        newWindow.document.close();
      }
    }

    return { type: 'info', message: 'Receipt downloaded as image.' };
  } catch (error) {
    console.error('Error sharing receipt:', error);
    return { type: 'error', message: 'Unable to share receipt on this device.' };
  } finally {
    cleanupReceiptPreview(container);
  }
};
