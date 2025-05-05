import React from 'react';
import fastestLogo from "../../assets/fastestlogo.png";
import Button from '../atoms/Button';
import LanguageDropdown from '../molecules/LanguangeDropdown';

export default function RegNavbar() {
  return (
    <nav>
        <div className='flex justify-between items-center md:px-12 px-6 py-4 shadow'>
            <div className='w-[100px]'>
                <img src={fastestLogo} alt="Fastest logo w-full" />
            </div>

            <div className='flex gap-x-4 items-center'>
                <div>
                    
                </div>
                <LanguageDropdown />
                <Button buttonVariant='login' label='Login'/>
                <Button buttonVariant='primary' label='Register'/>
            </div>
        </div>
    </nav>
  )
}
