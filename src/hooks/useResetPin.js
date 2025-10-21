import usePost from './usePost';

export default function useResetPin() {
  const { 
    mutate: resetPinApi, 
    loading: resettingPin, 
    error: resetError 
  } = usePost('/auth/pin-reset');

  const resetPin = async (oldPin, newPin, confirmNewPin) => {
    try {
      const response = await resetPinApi({
        old_pin: oldPin,
        new_pin: newPin,
        confirm_new_pin: confirmNewPin
      });
      return { success: true, data: response };
    } catch (error) {
      // Handle different error response structures
      let errorMessage = 'Failed to reset PIN';
      
      if (error.response && error.response.data) {
        // Axios error with response data
        const errorData = error.response.data;
        
        if (typeof errorData === 'string') {
          errorMessage = errorData;
        } else if (errorData.error) {
          errorMessage = errorData.error;
        } else if (errorData.message) {
          errorMessage = errorData.message;
        }
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      return { success: false, error: errorMessage };
    }
  };

  return {
    resettingPin,
    resetError,
    resetPin
  };
}