// /hooks/useResetPin.js
import usePost from './usePost';
import usePut from './usePut';

export default function useResetPin() {
  // Verify current PIN step
  const { 
    mutate: verifyCurrentPinApi, 
    loading: verifyingCurrentPin, 
    error: currentPinError 
  } = usePost('/verify-pin'); // Endpoint to verify current PIN
  
  // Verify password step
  const { 
    mutate: verifyPassword, 
    loading: verifyingPassword, 
    error: passwordError 
  } = usePost('/verify-password/');
  
  // Set new PIN step
  const { 
    mutate: updatePin, 
    loading: updatingPin, 
    error: pinError 
  } = usePut('/pin/');

  const verifyCurrentPin = async (currentPin) => {
    try {
      const response = await verifyCurrentPinApi({ current_pin: currentPin });
      return { success: true, data: response };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const verifyUserPassword = async (password) => {
    try {
      const response = await verifyPassword({ password });
      // Backend should return a verification token for the PIN reset
      if (response.verification_token) {
        localStorage.setItem('passwordVerificationToken', response.verification_token);
      }
      return { success: true, data: response };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const resetPin = async (newPin) => {
    try {
      // Get verification token from password verification
      const verificationToken = localStorage.getItem('passwordVerificationToken');
      
      const payload = { 
        new_pin: newPin
      };
      
      // Include verification token if available
      if (verificationToken) {
        payload.password_verification_token = verificationToken;
      }
      
      const response = await updatePin(payload);
      
      // Clear all temporary data after successful reset
      localStorage.removeItem('passwordVerificationToken');
      
      return { success: true, data: response };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  return {
    verifyingCurrentPin,
    verifyingPassword,
    updatingPin,
    currentPinError,
    passwordError,
    pinError,
    verifyCurrentPin,
    verifyUserPassword,
    resetPin
  };
}