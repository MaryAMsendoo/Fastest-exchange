import React from 'react';
import '../../index.css';

export default function Loading() {
  return (
    <div className="fixed inset-0 flex items-center justify-center backdrop-blur-sm z-50">
      <div className="spinner relative w-20 h-20">
        <div className="segment segment1 absolute w-full h-full rounded-full border-4 border-t-[var(--secondary-color)] border-r-transparent border-b-transparent border-l-[var(--primary-color)]"></div>
        <div className="segment segment2 absolute w-4/5 h-4/5 top-[10%] left-[10%] rounded-full border-4 border-b-[var(--secondary-color)] border-l-transparent border-t-transparent border-r-[var(--primary-color)]"></div>
      </div>
    </div>
  );
}
