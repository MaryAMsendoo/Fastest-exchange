import React, { useState } from 'react';
import fastestLogo from "../../assets/fastestlogo.png";
import Button from '../atoms/Button';
import LanguageDropdown from '../molecules/LanguangeDropdown';
import { NavLink, useNavigate } from 'react-router-dom';

export default function RegNavbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <nav className="bg-white shadow fixed top-0 left-0 right-0 z-50">
      <div className='flex justify-between items-center md:px-12 px-4 py-3 md:py-2'>
        {/* Logo */}
        <div className='w-24 sm:w-32 md:w-36 flex-shrink-0'>
          <img src={fastestLogo} alt="Fastest logo" className="w-full h-auto" />
        </div>

        {/* Desktop Navigation */}
        <div className='hidden md:flex gap-x-3 lg:gap-x-4 items-center'>
          <LanguageDropdown />
          <NavLink to='/login'>
            <Button buttonVariant='login' label='Login' />
          </NavLink>
          <NavLink to='/sign-up'>
            <Button buttonVariant='primary' label='Register' />
          </NavLink>
        </div>

        {/* Mobile Menu Button */}
        <button
          className='md:hidden p-2 rounded-md hover:bg-gray-100 transition-colors'
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label="Toggle menu"
        >
          <svg
            className="w-6 h-6 text-gray-700"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            {isMobileMenuOpen ? (
              <path d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className='md:hidden border-t border-gray-200 bg-white shadow-lg'>
          <div className='px-4 py-4 space-y-3'>
            <div className='pb-2 border-b border-gray-100'>
              <LanguageDropdown />
            </div>
            <div className='flex gap-2 justify-between'>
            <NavLink to='/login' className='block w-md border-2 border-gray-300 rounded-lg' onClick={() => setIsMobileMenuOpen(false)}>
              <Button buttonVariant='login' label='Login' className='w-full' />
            </NavLink>
            <NavLink to='/sign-up' className='block w-md' onClick={() => setIsMobileMenuOpen(false)}>
              <Button buttonVariant='primary' label='Register' className='w-full' />
            </NavLink>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}