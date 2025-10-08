// src/pages/CreateNewPassword.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FormRow from '../Components/molecules/FormRow';
import Button from '../Components/atoms/Button';
import continuebtn from "../assets/disabledarrow.png";
import Modal from '../Components/atoms/Modal';
import { useUser } from '../Components/auth/UserContext';

export default function CreateNewPassword() {
  const [password, setPassword] = useState('');
  const [repeatPassword, setRepeatPassword] = useState('');
  const [err, setErr] = useState('');
  const [showModal, setShowModal] = useState(false);
  const navigate = useNavigate();

  const { user, setUser } = useUser();

  const handleSubmit = () => {
    const symbolRegex = /[!@#$%^&*(),.?":{}|<>]/;
    const numberRegex = /[0-9]/;
    const letterRegex = /[a-zA-Z]/;

    if (!password || !repeatPassword) {
      setErr("Both fields are required.");
    } else if (password !== repeatPassword) {
      setErr("Passwords do not match.");
    } else if (password.length < 6) {
      setErr("Password must be at least 6 characters.");
    } else if (!symbolRegex.test(password) || !numberRegex.test(password) || !letterRegex.test(password)) {
      setErr("Password must include at least one letter, one number, and one symbol.");
    } else {
      setErr('');

      // Update user password in context and localStorage
      const updatedUser = { ...user, password };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));

      // Show modal (wait for user to click continue)
      setShowModal(true);
    }
  };

  const handleModalContinue = () => {
    setShowModal(false);
    navigate("/dashboard/settings");
  };

  return (
    <div className='pt-6'>
      <div>
        <h2 className='text-[1.7rem] font-[700] text-[var(--primary-color)]'>Enter Password</h2>
        <p className='text-gray-600 text-[.8rem] font-[500]'>Enter your new password to proceed</p>
      </div>
      <div className='flex flex-col mt-6 gap-6'>
        <div className='w-sm'>
          <FormRow
            type='password'
            formVariant='standard'
            onChange={(e) => setPassword(e.target.value)}
            value={password}
            labelText="Enter New Password"
            placeholder='***************'
          />
        </div>

        <div className='w-sm'>
          <FormRow
            type='password'
            labelText='Re-enter new Password'
            value={repeatPassword}
            onChange={(e) => setRepeatPassword(e.target.value)}
            formVariant='standard'
            placeholder='***************'
          />
        </div>
        {err && <p className='text-red-600 text-[.8rem] font-[500]'>{err}</p>}
        <div className='w-[220px]'>
          <Button
            label='Continue'
            className=''
            buttonVariant='primary'
            onClick={handleSubmit}
            image={<img src={continuebtn} alt='continue' />}
          />
        </div>

        {showModal && (
          <Modal
            title="Password Change Successful!"
            message="Kindly use this new password subsequently."
            onClose={() => setShowModal(false)}
            onContinue={handleModalContinue}
          />
        )}
      </div>
    </div>
  );
}
