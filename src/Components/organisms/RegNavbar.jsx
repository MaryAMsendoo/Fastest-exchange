import React from 'react';
import fastestLogo from "../../assets/fastestlogo.png";
import Button from '../atoms/Button';
import LanguageDropdown from '../molecules/LanguangeDropdown';

export default function RegNavbar() {
  return (
    <nav className="bg-white shadow fixed top-0 left-0 right-0 z-50">
      <div className='flex justify-between items-center md:px-12 px-6 py-3 shadow'>
        <div className='w-[100px]'>
          <img src={fastestLogo} alt="Fastest logo w-[100%]" />
        </div>

        <div className='flex gap-x-4 items-center'>
          <div>

          </div>
          <LanguageDropdown />
          <Button buttonVariant='login' label='Login' />
          <Button buttonVariant='primary' label='Register' className='' />
        </div>
      </div>
    </nav>
  )
}
