import React from 'react'
import { Route, Routes } from 'react-router-dom'
import Settings from '../pages/Settings'
import AccountSetting from '../pages/AccountSetting'
import Security from '../pages/Security'
import IdVerification from '../pages/SelectCountry'
import DocumentType from '../pages/DocumentType'
import EnterIdNumber from '../pages/EnterIdNumber'
import ResetPin from '../pages/ResetPin'
import EnterPassword from '../pages/EnterPassword'
import ResetPassword from '../pages/ResetPassword'
import CreateNewPassword from '../pages/CreateNewPassword'
import About from '../pages/About'
import EditProfile from '../pages/EditProfile'
import KYCStatus from '../Components/organisms/KYCStatus'

export default function SettingsRoutes() {
  return (
    <div className='md:pt-6 pt-20 px-[2.5%]'>
      <Routes>
        <Route path='/' element={<Settings />} />
        <Route path='account' element={<AccountSetting />} />
        <Route path='account/edit-profile' element={<EditProfile />} />

        {/* Security routes with nested children */}
        {/* ID */}
        <Route path='security' element={<Security />} />
        <Route path='security/ID' element={<IdVerification />} />
        <Route path="security/ID/Document-Type" element={<DocumentType />} />
        
        {/* Dynamic route for all document types */}
        <Route path="security/ID/Document-Type/:docType" element={<EnterIdNumber />} />
        
        <Route path='security/ID/status' element={<KYCStatus />} />

        {/* Reset pin - Separate routes */}
        <Route path='security/reset-pin' element={<ResetPin />} />
        <Route path='security/reset-pin/password' element={<EnterPassword />} />

        {/* Reset Password */}
        <Route path='security/password-reset' element={<ResetPassword />} />
        <Route path='security/password-reset/create-new-password' element={<CreateNewPassword />} />

        {/* About routes */}
        <Route path='about' element={<About />} />

        {/* Add more routes as needed */}
      </Routes>
    </div>
  )
}