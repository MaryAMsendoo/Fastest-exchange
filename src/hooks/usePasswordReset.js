// /hooks/usePasswordReset.js
import { useState } from 'react';
import usePost from './usePost';
import usePut from './usePut';

export default function usePasswordReset() {
  const [otpData, setOtpData] = useState(null);

  // Request OTP step
  const { 
    mutate: requestOtp, 
    loading: requestingOtp, 
    error: requestOtpError 
  } = usePost('/auth/password-reset/request/');

  // Verify OTP step
  const { 
    mutate: verifyOtp, 
    loading: verifyingOtp, 
    error: verifyOtpError 
  } = usePost('/auth/password-reset/verify/');

  // Set new password step
  const { 
    mutate: confirmPassword, 
    loading: confirmingPassword, 
    error: confirmPasswordError 
  } = usePut('/auth/password-reset/confirm/');

  const requestPasswordResetOtp = async (email) => {
    try {
      const response = await requestOtp({ email });
      setOtpData({ email });
      return { success: true, data: response };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const verifyResetOtp = async (otpCode) => {
    if (!otpData?.email) {
      throw new Error('No OTP request found. Please request a new OTP.');
    }
    
    try {
      const response = await verifyOtp({ 
        email: otpData.email, 
        otp_code: otpCode 
      });
      
      // Store verification token for the final step
      setOtpData(prev => ({ 
        ...prev, 
        verification_token: response.verification_token 
      }));
      
      return { success: true, data: response };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const setNewPassword = async (newPassword) => {
    if (!otpData?.verification_token) {
      throw new Error('OTP not verified. Please verify OTP first.');
    }
    
    try {
      const response = await confirmPassword({
        email: otpData.email,
        new_password: newPassword,
        otp_verification_token: otpData.verification_token
      });
      
      // Clear OTP data after successful password reset
      setOtpData(null);
      
      return { success: true, data: response };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  return {
    otpData,
    requestingOtp,
    verifyingOtp,
    confirmingPassword,
    requestOtpError,
    verifyOtpError,
    confirmPasswordError,
    requestPasswordResetOtp,
    verifyResetOtp,
    setNewPassword
  };
}