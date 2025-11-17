// src/services/errorParser.js

// Convert python-like dict string to JSON then parse
export const normalizePythonDictString = (s) => {
  try {
    const match = s.match(/\{(?:.|\n)*\}/);
    if (!match) return null;
    let jsonLike = match[0];

    // Convert to JSON-ish: single quotes -> double, True/False/None -> true/false/null
    jsonLike = jsonLike.replace(/'/g, '"');
    jsonLike = jsonLike.replace(/\bFalse\b/g, 'false');
    jsonLike = jsonLike.replace(/\bTrue\b/g, 'true');
    jsonLike = jsonLike.replace(/\bNone\b/g, 'null');

    return JSON.parse(jsonLike);
  } catch {
    return null;
  }
};

export const extractObjectToMessage = (obj) => {
  if (!obj) return null;
  if (typeof obj === 'string') return obj;
  if (Array.isArray(obj)) return obj.join('; ');
  if (typeof obj === 'object') {
    return Object.entries(obj)
      .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`)
      .join('; ');
  }
  return String(obj);
};

export const humanizeApiError = (err, fallback = 'Request failed') => {
  const rawDetail = err?.response?.data?.detail;
  const messageFromBody = err?.response?.data?.message || err?.response?.data?.error;
  let message = messageFromBody || err?.message || fallback;

  // Convert a detail structure into { field -> message }
  const detailObj = (detail) => {
    if (!detail) return null;
    if (typeof detail === 'string') return { _general: detail };
    if (Array.isArray(detail)) return { _general: detail.join('; ') };
    if (typeof detail === 'object') {
      return Object.entries(detail).reduce((acc, [k, v]) => ({
        ...acc,
        [k]: Array.isArray(v) ? v.join(', ') : v
      }), {});
    }
    return { _general: String(detail) };
  };

  let details = null;

  if (rawDetail && typeof rawDetail === 'string') {
    const parsed = normalizePythonDictString(rawDetail);
    if (parsed?.detail) {
      details = detailObj(parsed.detail);
    } else {
      message = rawDetail;
      details = { _general: rawDetail };
    }
  } else if (rawDetail) {
    details = detailObj(rawDetail);
  }

  // Also try to parse messageFromBody if it contains a python dict
  if (!details && !messageFromBody && typeof err?.response?.data === 'string') {
    const parsed = normalizePythonDictString(err.response.data);
    if (parsed?.detail) {
      details = detailObj(parsed.detail);
    }
  }

  // Format a human-friendly message (non-JSON). Prefer a readable multi-line
  // string; map common keys to more friendly labels.
  const LABELS = {
    document_id: 'Card Number',
    national_id: 'National ID',
    document: 'Document',
    nin_number: 'NIN',
    voters_id: 'Voters ID',
    passport_number: 'Passport number',
    given_name: 'Given name',
    surname: 'Surname',
    date_of_birth: 'Date of birth',
    state: 'State',
  };

  const fieldLabel = (key) => LABELS[key] || key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

  let formattedMessage = message || fallback;
  if (details && typeof details === 'object') {
    // Build a multiline string or a simple joined sentence
    const lines = Object.entries(details).map(([k, v]) => {
      const label = k === '_general' ? '' : `${fieldLabel(k)}: `;
      return label + v;
    }).filter(Boolean);

    if (lines.length > 0) {
      formattedMessage = lines.join('\n');
    }
  }

  return { message: formattedMessage || fallback, details };
};
