
// ===== KYCService.js =====
// Just constants - no API calls for now
export const KYC_DOC_TYPES = {
  NIN: 'National ID Number',
  DL: 'Drivers Licence',
  PASSPORT: 'Passport',
  PVC: 'Voters Card'
};

export const KYC_COUNTRIES = {
  NG: 'Nigeria',
  UG: 'Uganda'
};

export const KYC_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected'
};

// Helper functions for validation
export const validateIdNumber = (docType, idNumber, countryCode) => {
  if (!idNumber?.trim()) {
    return 'ID Number is required';
  }

  // Add specific validation rules based on document type and country
  switch (docType) {
    case 'NIN':
      if (countryCode === 'NG' && !/^\d{11}$/.test(idNumber)) {
        return 'Nigerian NIN must be 11 digits';
      }
      break;
    case 'PASSPORT':
      if (!/^[A-Z]\d{8}$/.test(idNumber)) {
        return 'Invalid passport format';
      }
      break;
    // Add more validation rules as needed
  }

  return null;
};