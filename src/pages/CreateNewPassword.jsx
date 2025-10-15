// CreateNewPassword.js - Updated with backend integration
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FormRow from '../Components/molecules/FormRow';
import Button from '../Components/atoms/Button';
import continuebtn from "../assets/disabledarrow.png";
import Modal from '../Components/atoms/Modal';
import { useUser } from '../Components/auth/UserContext';
import usePasswordReset from '../hooks/usePasswordReset';

export default function CreateNewPassword() {
  const [password, setPassword] = useState('');
  const [repeatPassword, setRepeatPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [showModal, setShowModal] = useState(false);
  const navigate = useNavigate();

  const { user } = useUser();

  const {
    confirmingPassword,
    confirmPasswordError,
    setNewPassword
  } = usePasswordReset();

  const validateForm = () => {
    const newErrors = {};
    const symbolRegex = /[!@#$%^&*(),.?":{}|<>]/;
    const numberRegex = /[0-9]/;
    const letterRegex = /[a-zA-Z]/;

    if (!password.trim()) {
      newErrors.password = "Password is required.";
    } else if (password.length < 8) {
      newErrors.password = "Password must be at least 8 characters.";
    } else if (!symbolRegex.test(password) || !numberRegex.test(password) || !letterRegex.test(password)) {
      newErrors.password = "Password must include at least one letter, one number, and one symbol.";
    }

    if (!repeatPassword.trim()) {
      newErrors.repeatPassword = "Please confirm your password.";
    } else if (password !== repeatPassword) {
      newErrors.repeatPassword = "Passwords do not match.";
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});

    try {
      const result = await setNewPassword(password);
      
      if (result.success) {
        // Show success modal
        setShowModal(true);
      } else {
        setErrors({ submit: result.error || 'Failed to reset password.' });
      }
    } catch (error) {
      setErrors({ submit: 'An error occurred. Please try again.' });
    }
  };

  const handleModalContinue = () => {
    setShowModal(false);
    navigate("/dashboard/settings");
  };

  const handleInputChange = (field, value) => {
    if (field === 'password') setPassword(value);
    if (field === 'repeatPassword') setRepeatPassword(value);
    
    // Clear field-specific errors when user types
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
    if (errors.submit) {
      setErrors(prev => ({ ...prev, submit: '' }));
    }
  };

  return (
    <div className='pt-6'>
      <div>
        <h2 className='text-[1.7rem] font-[700] text-[var(--primary-color)]'>Enter Password</h2>
        <p className='text-gray-600 text-[.8rem] font-[500]'>Enter your new password to proceed</p>
      </div>
      
      <form onSubmit={handleSubmit} className='flex flex-col mt-6 gap-6'>
        <div className='w-sm'>
          <FormRow
            inputVariant="default"
            formVariant='standard'
            labelVariant='default'
            labelText="Enter New Password"
            inputProps={{
              type: 'password',
              placeholder: '***************',
              value: password,
              onChange: (e) => handleInputChange('password', e.target.value),
              disabled: confirmingPassword
            }}
          />
          {errors.password && <p className='text-red-600 text-[.8rem] font-[500] mt-1'>{errors.password}</p>}
        </div>

        <div className='w-sm'>
          <FormRow
            inputVariant="default"
            formVariant='standard'
            labelVariant='default'
            labelText='Re-enter new Password'
            inputProps={{
              type: 'password',
              placeholder: '***************',
              value: repeatPassword,
              onChange: (e) => handleInputChange('repeatPassword', e.target.value),
              disabled: confirmingPassword
            }}
          />
          {errors.repeatPassword && <p className='text-red-600 text-[.8rem] font-[500] mt-1'>{errors.repeatPassword}</p>}
        </div>

        {errors.submit && (
          <p className='text-red-600 text-[.8rem] font-[500]'>{errors.submit}</p>
        )}

        {confirmPasswordError && !errors.submit && (
          <p className='text-red-600 text-[.8rem] font-[500]'>{confirmPasswordError}</p>
        )}

        <div className='w-[220px]'>
          <Button
            label={confirmingPassword ? 'Resetting...' : 'Continue'}
            className=''
            buttonVariant='primary'
            type="submit"
            disabled={confirmingPassword}
            image={<img src={continuebtn} alt='continue' />}
          />
        </div>

        {showModal && (
          <Modal
            title="Password Change Successful!"
            message="Your password has been reset successfully. Kindly use this new password for subsequent logins."
            onContinue={handleModalContinue}
          />
        )}
      </form>
    </div>
  );
}