import React from 'react';
import arrowright from "../../assets/arrowrotate.png";

export default function ArrowUp() {
    return (
        <img
            src={arrowright}
            alt="Continue"
            style={{
                width: '12px',
                height: '12px',
                verticalAlign: 'middle',
                display: 'inline-block',
            }}
        />
    );
}
