import React from 'react';
import arrowright from "../../assets/arrowrotate.png";

export default function ArrowUp() {
    return (
       <div className='w-[30px] h-[20px] flex items-center justify-center'>
         <img
            src={arrowright}
            alt="Continue"
            style={{
                width: '30px',
                height: '30px',
                verticalAlign: 'middle',
                display: 'inline-block',
            }}
        />
       </div>
    );
}
