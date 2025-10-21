import { useState, useCallback } from 'react';
import usePost from './usePost';

export default function usePasswordReset() {
  const [requestingOtp, setRequestingOtp] = useState(false);
  const [confirmingPassword, setConfirmingPassword] = useState(false);
  
  const { mutate: requestOtpApi } = usePost('/auth/password-reset/request', {
    showErrorToast: false
  });

  const { mutate: confirmPasswordApi } = usePost('/auth/password-reset/confirm', {
    showErrorToast: false
  });

  const getResetData = () => {
    try {
      return JSON.parse(localStorage.getItem('passwordResetData') || '{}');
    } catch {
      return {};
    }
  };

  const setResetData = (data) => {
    const currentData = getResetData();
    const newData = { ...currentData, ...data };
    localStorage.setItem('passwordResetData', JSON.stringify(newData));
    return newData;
  };

  const clearResetData = useCallback(() => {
    localStorage.removeItem('passwordResetData');
    setRequestingOtp(false);
    setConfirmingPassword(false);
  }, []);

  const extractErrorMessage = (error) => {
    if (error.response?.data?.error) {
      return error.response.data.error;
    } else if (error.response?.data && typeof error.response.data === 'string') {
      return error.response.data;
    } else if (error.message) {
      return error.message;
    } else if (error.data?.error) {
      return error.data.error;
    }
    
    return 'An unexpected error occurred';
  };

  const requestPasswordResetOtp = useCallback(async (email) => {
    setRequestingOtp(true);
    
    try {
      const response = await requestOtpApi({ email });
      setResetData({ email });
      setRequestingOtp(false);
      return { success: true, data: response };
    } catch (error) {
      setRequestingOtp(false);
      const errorMessage = extractErrorMessage(error);
      return { success: false, error: errorMessage };
    }
  }, [requestOtpApi]);

  const verifyResetOtp = useCallback(async (otpCode) => {
    const resetData = getResetData();
    if (!resetData.email) {
      throw new Error('Email not found. Please start over.');
    }
    
    setResetData({ otp: otpCode });
    return { success: true, data: { otp: otpCode } };
  }, []);

  const setNewPassword = useCallback(async (newPassword, confirmPasswordValue) => {
    setConfirmingPassword(true);
    
    const resetData = getResetData();
    
    if (!resetData.email || !resetData.otp) {
      setConfirmingPassword(false);
      throw new Error('Missing email or OTP. Please start over.');
    }

    try {
      const payload = {
        email: resetData.email,
        otp: resetData.otp,
        password: newPassword,
        confirm_password: confirmPasswordValue
      };

      const response = await confirmPasswordApi(payload);
      clearResetData();
      return { success: true, data: response };
    } catch (error) {
      setConfirmingPassword(false);
      const errorMessage = extractErrorMessage(error);
      return { success: false, error: errorMessage };
    }
  }, [confirmPasswordApi, clearResetData]);

  return {
    getResetData,
    requestingOtp,
    confirmingPassword,
    requestPasswordResetOtp,
    verifyResetOtp,
    setNewPassword,
    clearResetData
  };
}