import { Route, Routes } from 'react-router-dom';
import SignUp from './pages/SignUp';
import CheckYourMail from './pages/CheckYourMail';
import CompleteSignup from './pages/CompleteSignup';
import CreatePin from './pages/CreatePin';
import Login from './pages/Login';
import CreatePassword from './pages/CreatePassword';
import Settings from './pages/setting/Settings';
import AccountSetting from './pages/setting/AccountSetting';
import Security from './pages/setting/Security';
import SettingsLayout from './pages/setting/SettingLayout';

export default function RouteComponent() {
  return (
    <Routes>
      {/* Sign Up routes */}
      <Route path='/' element={<SignUp />} />
      <Route path='/comfirm-email' element={<CheckYourMail />} />
      <Route path='/create-password' element={<CreatePassword />} />
      <Route path='/complete-signup' element={<CompleteSignup />} /> {/* Fixed double slash */}
      <Route path='/create-pin' element={<CreatePin />} />
      <Route path='/login' element={<Login />} />

      {/* Settings routes with layout */}
      <Route path='/settings' element={<SettingsLayout />}>
        <Route index element={<Settings />} />
        <Route path='account' element={<AccountSetting />} />
        <Route path='security' element={<Security />} />
        {/* <Route path='about' element={<About />} /> */}
      </Route>
      
    </Routes>
  )
}