import React, { useEffect, useState } from 'react';
import RegNavbar from '../organisms/RegNavbar';
import RegFooter from '../organisms/RegFooter';
import FormRow from '../molecules/FormRow';
import Button from '../atoms/Button';
import ArrowUp from '../atoms/ArrowUp';
import { useNavigate } from 'react-router-dom';
import SignUpTitle from '../atoms/SignUpTitle';
import { useUser } from './UserContext';
import usePost from '../../hooks/usePost';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [success, setSuccess] = useState('');
  const [localError, setLocalError] = useState('');
  const navigate = useNavigate();

  const { setUser } = useUser();
  const { mutate, error, loading } = usePost('/auth/login');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    setSuccess('');

    if (!email || !password) {
      setLocalError('Email and password are required');
      return;
    }

    try {
      const result = await mutate({ email, password });
      console.log('Login result:', result); // Should include at least email or name

      if (!result || !result.email) {
        setLocalError('Unexpected response from server.');
        return;
      }

      // Construct fallback user from what's returned
      const fallbackUser = {
        firstName: result.firstName || 'User',
        lastName: result.lastName || '',
        email: result.email
      };

      // Save to local storage and context
      localStorage.setItem('user', JSON.stringify(fallbackUser));
      setUser(fallbackUser);

      setSuccess("Login successful! Redirecting...");
      setTimeout(() => {
        navigate('/dashboard');
      }, 3000);

    } catch (err) {
      const message = err?.response?.data?.message || 'Login failed';
      console.log(message)
      setLocalError(message);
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
        {/* Left heading */}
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
                placeholder: '',
                value: email,
                onChange: (e) => setEmail(e.target.value),
              }}
            />

            <FormRow
              inputVariant='underline'
              formVariant='floating'
              labelVariant='default'
              labelText='Password'
              inputProps={{
                type: 'password',
                placeholder: '',
                value: password,
                onChange: (e) => setPassword(e.target.value),
              }}
            />

            {/* Error messages */}
            {localError && <p className='text-red-500 text-sm mt-2'>{localError}</p>}
            {error && <p className='text-red-500 text-sm mt-2'>{error}</p>}
            {success && <p className='text-green-600 text-sm mt-2'>{success}</p>}


            <div className='text-right mt-2 mb-4'>
              <a href='#' className='text-[var(--secondary-color)] text-sm'>Forgot Password?</a>
            </div>

            <Button
              type='submit'
              buttonVariant='primary'
              label={loading ? 'Logging in...' : 'Login'}
              image={<ArrowUp />}
              className='mt-5 w-full md:mb-4'
            />
          </div>
        </form>
      </div>
      <RegFooter className='md:bg-transparent bg-white' />
    </div>
  );
}
