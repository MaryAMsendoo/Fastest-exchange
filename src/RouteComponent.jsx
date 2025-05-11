import React from 'react';
import { Route, Routes } from 'react-router-dom';
import SignUp from './pages/SignUp';
import CheckYourMail from './pages/CheckYourMail';
import CompleteSignup from './pages/CompleteSignup';
import CreatePin from './pages/CreatePin';
import Login from './pages/Login';
import CreatePassword from './pages/CreatePassword';
import Settings from './pages/Settings';

export default function RouteComponent() {
  return (
    <Routes>
      {/* Sign Up routes */}
      <Route path='/' element={<SignUp />} />
      <Route path='/comfirm-email' element={<CheckYourMail />} />
      <Route path='/create-password' element={<CreatePassword />} />
      <Route path='//complete-signup' element={<CompleteSignup />} />
      <Route path='/create-pin' element={<CreatePin />} />
      <Route path='/login' element={<Login />} />

      {/* Settings routes */}
      <Route path='/settings' element={<Settings />} />
    </Routes>
  )
}
