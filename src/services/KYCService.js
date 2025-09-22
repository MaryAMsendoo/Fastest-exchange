// src/services/KYCService.js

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
      if (countryCode === 'UG' && !/^\d{14}$/.test(idNumber)) {
        return 'Ugandan NIN must be 14 digits';
      }
      break;
    case 'PASSPORT':
      if (countryCode === 'NG' && !/^[A-Z]\d{8}$/.test(idNumber)) {
        return 'Nigerian passport format: 1 letter + 8 digits (e.g., A12345678)';
      }
      if (countryCode === 'UG' && !/^[A-Z]{2}\d{7}$/.test(idNumber)) {
        return 'Ugandan passport format: 2 letters + 7 digits (e.g., AB1234567)';
      }
      break;
    case 'DL':
      if (countryCode === 'NG' && !/^[A-Z]{3}-\d{2}-\d{2}-\d{6}$/.test(idNumber)) {
        return 'Nigerian driving license format: AAA-00-00-000000';
      }
      if (countryCode === 'UG' && idNumber.length < 8) {
        return 'Ugandan driving license must be at least 8 characters';
      }
      break;
    case 'PVC':
      if (countryCode === 'NG' && !/^\d{19}$/.test(idNumber)) {
        return 'Nigerian voters card (PVC) must be 19 digits';
      }
      break;
    // Add more validation rules as needed
  }

  return null;
};

// Additional validation for Uganda-specific fields
export const validateUgandaKYCData = (data) => {
  const errors = {};

  if (!data.given_name?.trim()) {
    errors.given_name = 'Given name is required';
  }

  if (!data.document_id?.trim()) {
    errors.document_id = 'Document ID is required';
  }

  if (!data.date_of_birth) {
    errors.date_of_birth = 'Date of birth is required';
  } else {
    // Validate date format and age
    const birthDate = new Date(data.date_of_birth);
    const today = new Date();
    const age = today.getFullYear() - birthDate.getFullYear();
    
    if (age < 18) {
      errors.date_of_birth = 'Must be at least 18 years old';
    }
    
    if (birthDate > today) {
      errors.date_of_birth = 'Date of birth cannot be in the future';
    }
  }

  return Object.keys(errors).length > 0 ? errors : null;
};