import React, { useEffect, useState } from 'react';
import bglogo from '../../assets/fastestbglogo.png';

export default function Toast({
  title,
  subTitle,
  type = 'info',
  duration = 3000,
  onClose, // from ToastContainer
}) {
  const [visible, setVisible] = useState(false);

  // Animate in/out
  useEffect(() => {
    setVisible(true);
    const timer = setTimeout(() => handleClose(), duration);
    return () => clearTimeout(timer);
  }, [duration]);

  const handleClose = () => {
    setVisible(false);
    // Give the fade-out animation time (0.5s) before removing
    setTimeout(() => {
      if (onClose) onClose();
    }, 500);
  };

  // background colors by type
  const typeStyles = {
    success: 'bg-green-50 border-green-200 text-green-800',
    error: 'bg-red-50 border-red-200 text-red-800',
    warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
    info: 'bg-blue-50 border-blue-200 text-blue-800',
  };

  return (
    <div
      className={`
        transition-all duration-500 transform
        ${visible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-10'}
      `}
    >
      <div
        style={{
          backgroundImage: `url(${bglogo})`,
          backgroundSize: 'contain',
          backgroundPosition: 'left bottom',
        }}
        className={`relative bg-no-repeat min-h-[100px] w-md mt-1 rounded-lg shadow-lg border ${typeStyles[type]}`}
      >
        {/* Close button */}
        <button
          onClick={handleClose}
          className="absolute top-2 right-2 text-lg text-gray-500 hover:text-gray-700"
        >
          ✕
        </button>

        <div className="flex flex-col items-start justify-end min-h-[20vh] pb-4 px-8 gap-2">
          <h1 className="font-bold text-[2rem] leading-tight">{title}</h1>
          <p className="text-[1rem] font-[400] text-gray-400  opacity-80">{subTitle}</p>
        </div>
      </div>
    </div>
  );
}
