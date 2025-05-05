import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import SignUp from './pages/SignUp';
import CheckYourMail from './pages/CheckYourMail';


export default function App() {
  return (
    <div>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<SignUp />} />
          <Route path='/check-your-mail' element={<CheckYourMail />} />
        </Routes>
      </BrowserRouter>
    </div>
  )
}
