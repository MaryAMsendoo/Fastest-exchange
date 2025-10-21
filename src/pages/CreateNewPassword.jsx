// CreateNewPassword.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FormRow from '../Components/molecules/FormRow';
import Button from '../Components/atoms/Button';
import continuebtn from "../assets/disabledarrow.png";
import Modal from '../Components/atoms/Modal';
import usePasswordReset from '../hooks/usePasswordReset';

export default function CreateNewPassword() {
  const [password, setPassword] = useState('');
  const [repeatPassword, setRepeatPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [showModal, setShowModal] = useState(false);
  const navigate = useNavigate();

  const {
    getResetData,
    confirmingPassword,
    confirmPasswordError,
    setNewPassword,
    clearResetData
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
      const result = await setNewPassword(password, repeatPassword);
      
      if (result.success) {
        setShowModal(true);
      } else {
        setErrors({ submit: result.error || 'Failed to reset password.' });
        clearResetData();
      }
    } catch (error) {
      setErrors({ submit: 'An error occurred. Please try again.' });
      clearResetData();
    }
  };

  const handleModalContinue = () => {
    setShowModal(false);
    navigate("/dashboard/settings");
  };

  const handleInputChange = (field, value) => {
    if (field === 'password') setPassword(value);
    if (field === 'repeatPassword') setRepeatPassword(value);
    
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
    if (errors.submit) {
      setErrors(prev => ({ ...prev, submit: '' }));
    }
  };

  const resetData = getResetData();
  const isFormValid = password.trim() && repeatPassword.trim() && password === repeatPassword;

  return (
    <div className='pt-6'>
      <div>
        <h2 className='text-[1.7rem] font-[700] text-[var(--primary-color)]'>Enter New Password</h2>
        <p className='text-gray-600 text-[.8rem] font-[500]'>
          Setting new password for {resetData.email || 'your account'}
        </p>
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
            labelText='Confirm New Password'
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

        {errors.submit || confirmPasswordError ? (
          <p className='text-red-600 text-[.8rem] font-[500]'>
            {errors.submit || confirmPasswordError}
          </p>
        ) : confirmingPassword ? (
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-blue-600 text-sm">Processing...</span>
          </div>
        ) : null}

        <div className='w-[230px]'>
          <Button
            label={confirmingPassword ? 'Resetting Password...' : 'Reset Password'}
            className=''
            buttonVariant={isFormValid && !confirmingPassword ? 'primary' : 'disabled'}
            type="submit"
            disabled={confirmingPassword || !isFormValid}
            image={!confirmingPassword && <img src={continuebtn} className='w-9 h-6' alt='continue' />}
          />
        </div>

        {showModal && (
          <Modal
            title="Password Reset Successful!"
            message="Your password has been reset successfully. You can now login with your new password."
            onContinue={handleModalContinue}
          />
        )}
      </form>
    </div>
  );
}