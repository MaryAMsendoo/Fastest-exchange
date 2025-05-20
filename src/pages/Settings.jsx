import React from 'react'
import Swap from './Swap'
import { Route, Routes } from 'react-router-dom'

export default function Settings() {
  return (
    <div className='md:pt-10 pt-24'>
      <Routes>
        <Route path='/' element={<h1> Profile Settings</h1>} />
      </Routes>
    </div>
  )
}
