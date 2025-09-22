import React from 'react';
import editIcon from "../../assets/editicon.png";

export default function EditButton() {
    return (
        <div>
            <button className='flex gap-x-1 md:gap-x-6 border justify-center items-center rounded border-[#DAE0FD] px-2 md:px-3 md:mt-2 mt-1 h-8 md:h-10'>
                <div className='md:text-[.8rem] mt-2 text-[.7rem]'>Edit</div>
                <div><img src={editIcon} alt="edit icon" className='w-[12px] md:w-[15px] pt-0 md:pt-1' /></div>
            </button>
        </div>
    )
}
