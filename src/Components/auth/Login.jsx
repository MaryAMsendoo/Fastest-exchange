import React, { useState } from 'react';
import RegNavbar from '../organisms/RegNavbar';
import RegFooter from '../organisms/RegFooter';
import FormRow from '../molecules/FormRow';
import Button from '../atoms/Button';
import ArrowUp from '../atoms/ArrowUp';
import { useNavigate } from 'react-router-dom';
import SignUpTitle from '../atoms/SignUpTitle';
import { useUser } from './UserContext'; // Only one import needed
import usePost from '../../hooks/usePost';
import Loading from '../atoms/Loading';
import { TokenManager } from '../../services/api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [success, setSuccess] = useState('');
  const [localError, setLocalError] = useState('');
  const navigate = useNavigate();

  // Get login function from context instead of setUser
  const { login } = useUser();
  const { mutate, error, loading } = usePost('/auth/login');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    setSuccess('');

    if (!email || !password) {
      setLocalError('Email and password are required');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setLocalError('Please enter a valid email address');
      return;
    }

    try {
      const result = await mutate({ email, password });
      console.log('Login result:', result);

      if (result.access && result.refresh) {
        // Store tokens using TokenManager if needed
        TokenManager.setTokens(result.access, result.refresh);

        // Create user data from response or email
        const userData = {
          email: email,
          firstName: result.firstName || email.split('@')[0], // Use server data if available
          isAuthenticated: true,
          // Add any other user data from the response
          ...result.user // If the API returns user object
        };

        // Use the context's login function instead of manual storage
        const loginSuccess = login(userData, {
          access: result.access,
          refresh: result.refresh
        });

        if (loginSuccess) {
          setSuccess(result.message || "Login successful!");

          setTimeout(() => {
            navigate('/dashboard');
          }, 2000);
        } else {
          setLocalError('Failed to store login data');
        }

      } else {
        setLocalError('Invalid response from server: missing tokens');
      }

    } catch (err) {
      console.error('Login error:', err);
      let errorMsg = 'Login failed';

      if (err.response?.data) {
        const errorData = err.response.data;

        if (errorData.detail) {
          errorMsg = errorData.detail;
        } else if (errorData.non_field_errors) {
          errorMsg = Array.isArray(errorData.non_field_errors)
            ? errorData.non_field_errors[0]
            : errorData.non_field_errors;
        } else if (errorData.email) {
          errorMsg = Array.isArray(errorData.email)
            ? errorData.email[0]
            : errorData.email;
        } else if (errorData.password) {
          errorMsg = Array.isArray(errorData.password)
            ? errorData.password[0]
            : errorData.password;
        } else if (errorData.message) {
          errorMsg = errorData.message;
        }
      } else if (err.message) {
        errorMsg = err.message;
      }

      setLocalError(errorMsg);
    }
  };

  const h1 = (
    <>
      <span>Trusted</span> <br />
      <span className='text-[var(--secondary-color)]'>Financial <br /> Partner</span>
      <span> for the</span> <br /> Workforce
    </>
  );

  return (
    <div className='relative pt-10'>
      <RegNavbar />
      <div className='grid md:grid-cols-2'>
        <div><SignUpTitle h1={h1} /></div>

        <form
          onSubmit={handleSubmit}
          className='flex h-[80vh] flex-col mb-6 mt-8 items-center justify-center px-[10%]'
        >
          <div className='w-full max-w-md'>
            <div className='text-center pb-4'>
              <h2 className='text-[var(--primary-color)] text-[1.6rem] font-[700]'>Login</h2>
              <p className='text-gray-500 text-[.9rem]'>Login with Google or enter your details</p>
            </div>

            <FormRow
              inputVariant='underline'
              formVariant='floating'
              labelVariant='default'
              labelText='Email'
              inputProps={{
                type: 'email',
                placeholder: 'Enter your email',
                value: email,
                onChange: (e) => setEmail(e.target.value),
                disabled: loading,
                required: true
              }}
            />

            <FormRow
              inputVariant='underline'
              formVariant='floating'
              labelVariant='default'
              labelText='Password'
              inputProps={{
                type: 'password',
                placeholder: 'Enter your password',
                value: password,
                onChange: (e) => setPassword(e.target.value),
                disabled: loading,
                required: true
              }}
            />

            {localError && <p className='text-red-500 text-sm mt-2'>{localError}</p>}
            {error && <p className='text-red-500 text-sm mt-2'>{error}</p>}
            {success && <p className='text-green-600 text-sm mt-2'>{success}</p>}

            <div className='text-right mt-2 mb-4'>
              <a href='#' className='text-[var(--secondary-color)] text-sm'>Forgot Password?</a>
            </div>

            <Button
              type='submit'
              buttonVariant='primary'
              label={loading ? <Loading /> : 'Login'}
              image={!loading && <ArrowUp />}
              className='mt-5 w-full md:mb-4'
              disabled={loading}
            />
          </div>
        </form>
      </div>
      <RegFooter className='md:bg-transparent bg-white' />
    </div>
  );
}