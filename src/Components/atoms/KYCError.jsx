import React from 'react';

export default function KYCError({ response = {}, onRetry = () => {}, supportEmail = 'support@fastest-exchange.com' }) {
  const detail = response?.detail || response?.raw_response?.detail || 'Verification failed';
  const code = response?.response_code || response?.raw_response?.response_code || '';

  return (
    <div className="p-4 border rounded bg-white shadow-sm">
      <h2 className="text-lg font-semibold text-[#002455]">Verification Temporarily Unavailable</h2>
      <p className="mt-2 text-sm text-gray-700">{detail} {code && <span className="font-medium">({code})</span>}</p>

      <div className="mt-4 flex items-center gap-3">
        <button
          onClick={onRetry}
          className="px-4 py-2 rounded bg-[#002455] text-white text-sm"
        >
          Retry
        </button>
        <a
          href={`mailto:${supportEmail}?subject=KYC%20Verification%20Issue`}
          className="text-sm text-[#002455] underline"
        >
          Contact Support
        </a>
      </div>

      <p className="mt-3 text-xs text-gray-500">If the issue persists, try again later — the verification provider may be down.</p>
    </div>
  );
}
