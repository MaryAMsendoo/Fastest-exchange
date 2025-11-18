import React from 'react';
import arrowright from "../../assets/arrowrotate.png";

export default function ArrowUp() {
     return (
         <div className='w-[22px] h-[22px] flex items-center justify-center'>
            <img
                src={arrowright}
                alt="Continue"
                className='w-[18px] h-[18px]'
          />
         </div>
     );
}
