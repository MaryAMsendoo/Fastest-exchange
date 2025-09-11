import usePost from './usePost';
import useGet from './useGet';

// Simple KYC hooks - we'll add more as needed
export const useCreateKYC = () => {
  return usePost('/api/kyc/');
};

export const useGetKYCList = () => {
  return useGet('/api/kyc/');
};

export const useGetKYCDetail = (id) => {
  return useGet(id ? `/api/kyc/${id}/` : null);
};

export const useUpdateKYC = (id) => {
  return usePut(`/api/kyc/${id}/`);
};

export const useDeleteKYC = (id) => {
  return useDelete(`/api/kyc/${id}/`);
};

export const useGetKYCStatus = (id) => {
  return useGet(id ? `/api/kyc/${id}/status/` : null);
};

export const useVerifyKYC = () => {
  return usePost('/api/kyc/verify/');
};