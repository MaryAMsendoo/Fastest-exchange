import React from 'react';
import fastestLogo from "../../assets/fastestlogo.png";
import Button from '../atoms/Button';
import LanguageDropdown from '../molecules/LanguangeDropdown';
import { NavLink, useNavigate } from 'react-router-dom';

export default function RegNavbar() {

  return (
    <nav className="bg-white shadow fixed top-0 left-0 right-0 z-50">
      <div className='flex justify-between items-center md:px-12 px-6 py-2 shadow'>
        <div className='w-md'>
          <img src={fastestLogo} alt="Fastest logo w-full" />
        </div>

        <div className='flex gap-x-4 items-center'>
          <div>

          </div>
          <LanguageDropdown />
          <NavLink to='/login'>
            <Button buttonVariant='login' label='Login' />
          </NavLink>

          <NavLink to='/'>
            <Button buttonVariant='primary' label='Register' className='' />
          </NavLink>

        </div>
      </div>
    </nav>
  )
}
