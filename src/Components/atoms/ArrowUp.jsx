import React from 'react';
import arrowright from "../../assets/arrowrotate.png";

export default function ArrowUp() {
    return (
        <img
            src={arrowright}
            alt="Continue"
            style={{
                width: '16px',
                height: '16px',
                verticalAlign: 'middle',
                display: 'inline-block',
            }}
        />
    );
}
