import React from 'react';
import avater from "../../assets/avater.png";
import activesymbol from "../../assets/activesymbol.png";
import { useUser } from '../auth/UserContext'; // adjust the path if needed

export default function Profile() {
  const { user } = useUser(); // get user from context

  if (!user) return null; // or a loading skeleton if needed

  return (
    <div className='flex justify-between rounded border border-[#DAE0FD] p-2'>
      <div className='flex gap-4'>
        <div className='md:h-[65px] md:w-[65px] h-[50px] w-[50px] rounded-full bg-[#DAE0FD] flex items-center justify-center'>
          <div>
            <img src={avater} alt="profile picture" />
          </div>
        </div>
        <div className='md:pt-3 pt-1 text-[#555D68]'>
          <p className='text-[.8rem] font-[500] flex gap-x-1'>
            <span>{user.firstName}</span>
            <span>
              <img src={activesymbol} alt="active" className='w-[15px]' />
            </span>
          </p>
          <p className='text-[.7rem]'>{user.city}, {user.country}</p>
        </div>
      </div>
    </div>
  );
}
