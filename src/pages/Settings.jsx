import React from 'react';
import avater from "../assets/avater2.png";
import caution from "../assets/caution2.png";
import padluck from "../assets/padluck.png";
import { NavLink } from 'react-router-dom';
import Profile from '../Components/molecules/Profile';

export default function Settings() {
  return (
    <div className='flex flex-col gap-8 text-[var(--primary-color)]'>
       <div>
        <h2 className='text-5xl p-4 font-bold text-[var(--primary-color)]'>Settings</h2>
        <Profile />
       </div>
      <div className='flex flex-row gap-2'>
        <div>
          <img src={avater} alt="Account Settings" />
        </div>
        <div>
          <NavLink to="account" className="text-[1.3rem] font-[900]">Account Settings</NavLink>
          <p className='text-[.9rem] text-[400] pt-2 text-[var(--black-color)]'>Login verification, KYC, password, view submitted information</p>
        </div>
      </div>

      <div className='flex flex-row gap-2'>
        <div>
          <img src={caution} alt="Security Settings" />
        </div>
        <div>
          <NavLink to="security" className="text-[1.3rem] font-[900]">Security Settings</NavLink>
          <p className='text-[.9rem] text-black-400 pt-2 text-[var(--black-color)]'>Account name, account email, account address and phone number</p>
        </div>
      </div>

      <div className='flex flex-row gap-2'>
        <div>
          <img src={padluck} alt="About Fastest" />
        </div>
        <div>
          <NavLink to="about" className="text-[1.3rem] font-[900]">About Fastest</NavLink>
          <p className='text-[.9rem] text-black-400 pt-2 text-[var(--black-color)]'>Find out more information about Fastest</p>
        </div>
      </div>
    </div>
  );
}