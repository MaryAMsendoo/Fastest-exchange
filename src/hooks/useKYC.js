import usePost from './usePost';
import useGet from './useGet';
import usePut from './usePut';
import usePatch from './usePatch';
import useDelete from './useDelete';

// Based on your Postman collection:

// Create KYC (POST api kyc create)
export const useCreateKYC = () => {
  return usePost('/api/kyc/');
};

// Get KYC list (GET api kyc list)
export const useGetKYCList = () => {
  return useGet('/api/kyc/');
};

// Get specific KYC by ID (GET api kyc retrieve)
export const useGetKYC = (id) => {
  return useGet(id ? `/api/kyc/${id}/` : null);
};

// Get KYC status (GET api kyc status retrieve)
export const useGetKYCStatus = (id) => {
  return useGet(id ? `/api/kyc/${id}/status/` : null);
};

// Update KYC (PUT api kyc update)
export const useUpdateKYC = (id) => {
  return usePut(`/api/kyc/${id}/`);
};

// Partial update KYC (PATCH api kyc partial update)
export const usePatchKYC = (id) => {
  return usePatch(`/api/kyc/${id}/`);
};

// Delete KYC (DEL api kyc destroy)
export const useDeleteKYC = (id) => {
  return useDelete(`/api/kyc/${id}/`);
};

// Verify KYC (assuming this is under /api/kyc/verify/)
export const useVerifyKYC = () => {
  return usePost('/api/kyc/verify');
};

// Simplified hooks for common use cases:
export const useUserKYCStatus = (userId) => {
  // You might need to adjust this based on how your API filters by user
  return useGet(`/api/kyc/?user=${userId}`);
};

// Or if you have a direct user kyc endpoint (not shown in your Postman)
export const useGetUserKYC = () => {
  return useGet('/api/user/kyc/');
};