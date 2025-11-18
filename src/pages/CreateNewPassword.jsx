import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import RegNavbar from '../Components/organisms/RegNavbar';
import RegFooter from '../Components/organisms/RegFooter';
import SignUpTitle from '../Components/atoms/SignUpTitle';
import mailsent from '../assets/mailsent.png';
import { useUser } from '../Components/auth/UserContext';
import FormRow from '../Components/molecules/FormRow';
import Button from '../Components/atoms/Button';
import Modal from '../Components/atoms/Modal';
import usePasswordReset from '../hooks/usePasswordReset';
import ArrowUp from '../Components/atoms/ArrowUp';

export default function CreateNewPassword() {
  const [password, setPassword] = useState('');
  const [repeatPassword, setRepeatPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [showModal, setShowModal] = useState(false);
  const [touched, setTouched] = useState({ password: false, repeatPassword: false });
  const navigate = useNavigate();

  const {
    getResetData,
    confirmingPassword,
    setNewPassword,
    clearResetData
  } = usePasswordReset();

  // Real-time validation
  useEffect(() => {
    const validateField = (field, value) => {
      const symbolRegex = /[!@#$%^&*(),.?":{}|<>]/;
      const numberRegex = /[0-9]/;
      const letterRegex = /[a-zA-Z]/;

      switch (field) {
        case 'password':
          if (!value.trim()) return "Password is required.";
          if (value.length < 8) return "Password must be at least 8 characters.";
          if (!symbolRegex.test(value) || !numberRegex.test(value) || !letterRegex.test(value)) {
            return "Password must include at least one letter, one number, and one symbol.";
          }
          return '';
        
        case 'repeatPassword':
          if (!value.trim()) return "Please confirm your password.";
          if (password !== value) return "Passwords do not match.";
          return '';
        
        default:
          return '';
      }
    };

    const newErrors = {};
    
    // Only validate fields that have been touched or have values
    if (touched.password || password) {
      newErrors.password = validateField('password', password);
    }
    
    if (touched.repeatPassword || repeatPassword) {
      newErrors.repeatPassword = validateField('repeatPassword', repeatPassword);
    }

    // Remove empty error messages
    Object.keys(newErrors).forEach(key => {
      if (!newErrors[key]) delete newErrors[key];
    });

    setErrors(newErrors);
  }, [password, repeatPassword, touched]);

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

    // Mark all fields as touched to show all errors
    setTouched({ password: true, repeatPassword: true });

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
        setErrors({ submit: result.error });
        clearResetData();
      }
    } catch (error) {
      setErrors({ submit: 'An error occurred. Please try again.' });
      clearResetData();
    }
  };

  const { user } = useUser();

  const handleModalContinue = () => {
    setShowModal(false);

    // If user is not authenticated or this is the unauthenticated reset flow,
    // return to login. Otherwise navigate to settings.
    const isUnauthFlow = !user;

    if (isUnauthFlow) {
      navigate('/login');
    } else {
      navigate('/dashboard/settings');
    }
  };

  const handleInputChange = (field, value) => {
    if (field === 'password') setPassword(value);
    if (field === 'repeatPassword') setRepeatPassword(value);
    
    // Mark field as touched when user starts typing
    if (!touched[field]) {
      setTouched(prev => ({ ...prev, [field]: true }));
    }
    
    // Clear submit errors when user types
    if (errors.submit) {
      setErrors(prev => ({ ...prev, submit: '' }));
    }
  };

  const handleInputBlur = (field) => {
    // Mark field as touched when user leaves the field
    if (!touched[field]) {
      setTouched(prev => ({ ...prev, [field]: true }));
    }
  };

  const resetData = getResetData();
  
  const isFormValid = () => {
    const symbolRegex = /[!@#$%^&*(),.?":{}|<>]/;
    const numberRegex = /[0-9]/;
    const letterRegex = /[a-zA-Z]/;

    return (
      password.trim() &&
      repeatPassword.trim() &&
      password === repeatPassword &&
      password.length >= 8 &&
      symbolRegex.test(password) &&
      numberRegex.test(password) &&
      letterRegex.test(password) &&
      Object.keys(errors).length === 0
    );
  };

  const h1 = <><span>Reset <br /> Password</span> <br /> <span className='text-[var(--secondary-color)]'>for</span> your account</>

  return (
    <div className='relative pt-17'>
      <RegNavbar />
      <div className='grid md:grid-cols-2 gap-x-4'>
        <div className='md:block hidden'>
          <SignUpTitle h1={h1} />
        </div>
        <div className='flex justify-left py-[10%] md:py-[3.5%] px-[10%]'>
          <div>
            <div className='w-[70px] py-4'>
              <img src={mailsent} alt='Mail sent' className='w-[70px]' />
            </div>

            <div className='text-[#515151] md:text-[.75rem] text-[1rem]'>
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
              onBlur: () => handleInputBlur('password'),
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
              onBlur: () => handleInputBlur('repeatPassword'),
              disabled: confirmingPassword
            }}
          />
          {errors.repeatPassword && <p className='text-red-600 text-[.8rem] font-[500] mt-1'>{errors.repeatPassword}</p>}
        </div>

        {errors.submit && (
          <p className='text-red-600 text-[.8rem] font-[500]'>
            {errors.submit}
          </p>
        )}

        {confirmingPassword && (
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-blue-600 text-sm">Processing...</span>
          </div>
        )}

        <div className='w-[230px]'>
          <Button
            label={confirmingPassword ? 'Resetting Password...' : 'Reset Password'}
            buttonVariant={isFormValid() && !confirmingPassword ? 'primary' : 'disabled'}
            type="submit"
            disabled={confirmingPassword || !isFormValid()}
            image={<ArrowUp />}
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
          </div>
        </div>
      </div>
      <RegFooter />
    </div>
  );
}