// /hooks/usePasswordReset.js
import { useState, useCallback } from 'react';
import usePost from './usePost';

export default function usePasswordReset() {
  const [requestingOtp, setRequestingOtp] = useState(false);
  const [confirmingPassword, setConfirmingPassword] = useState(false);
  
  const { 
    mutate: requestOtpApi, 
    error: requestOtpError 
  } = usePost('/auth/password-reset/request', {
    showErrorToast: false
  });

  const { 
    mutate: confirmPasswordApi, 
    error: confirmPasswordError 
  } = usePost('/auth/password-reset/confirm', {
    showErrorToast: false
  });

  // Store reset data in localStorage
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

  // Step 1: Request OTP to be sent to email
  const requestPasswordResetOtp = useCallback(async (email) => {
    setRequestingOtp(true);
    
    try {
      const response = await requestOtpApi({ email });
      setResetData({ email });
      setRequestingOtp(false);
      return { success: true, data: response };
    } catch (error) {
      setRequestingOtp(false);
      return { success: false, error: error.message };
    }
  }, [requestOtpApi]);

  // Step 2: Store OTP (user input) for final submission
  const verifyResetOtp = useCallback(async (otpCode) => {
    const resetData = getResetData();
    if (!resetData.email) {
      throw new Error('Email not found. Please start over.');
    }
    
    try {
      setResetData({ otp: otpCode });
      return { success: true, data: { otp: otpCode } };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }, []);

  // Step 3: Final submission with all data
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
      return { success: false, error: error.message };
    }
  }, [confirmPasswordApi, clearResetData]);

  return {
    getResetData,
    requestingOtp,
    confirmingPassword,
    requestOtpError,
    confirmPasswordError,
    requestPasswordResetOtp,
    verifyResetOtp,
    setNewPassword,
    clearResetData
  };
}