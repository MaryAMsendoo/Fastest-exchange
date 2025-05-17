import React from 'react';
import { Outlet } from 'react-router-dom';


export default function SettingsLayout() {
  return (
    <div className='relative pl-[12%] pt-[5%] pr-4 pb-4 text-[var(--primary-color)]'>
      {/* This is where the nested route components will be rendered */}
      <Outlet />
    </div>
  );
}