import React, { useEffect, useState } from 'react';
import bglogo from '../../assets/fastestbglogo.png';

export default function Toast({
  title,
  subTitle,
  type = 'info',
  duration = 3000,
  onClose,
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Animate in
    setVisible(true);
    
    // Auto-close timer
    const timer = setTimeout(() => {
      handleClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration]);

  const handleClose = () => {
    setVisible(false);
    // Wait for fade-out animation before calling onClose
    setTimeout(() => {
      if (onClose) onClose();
    }, 500);
  };

  // Background colors by type
  const typeStyles = {
    success: 'bg-green-50 border-green-200 text-green-800',
    error: 'bg-red-50 border-red-200 text-red-800',
    warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
    info: 'bg-blue-50 border-blue-200 text-blue-800',
  };

  // Icon by type (optional enhancement)
  const icons = {
    success: '✓',
    error: '✕',
    warning: '⚠',
    info: 'ℹ',
  };

  return (
    <div
      className={`
        transition-all duration-500 ease-out transform
        ${visible ? 'opacity-100 translate-x-0 scale-100' : 'opacity-0 translate-x-10 scale-95'}
      `}
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
    >
      <div
        style={{
          backgroundImage: `url(${bglogo})`,
          backgroundSize: 'contain',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
        className={`
          relative 
          w-[calc(100vw-2rem)] max-w-[350px] sm:w-[350px] md:max-w-[400px]
          min-h-[100px]
          py-3 px-4
          rounded-lg shadow-lg border-2
          ${typeStyles[type]}
        `}
      >
        {/* Close button */}
        <button
          onClick={handleClose}
          className="absolute top-2 right-2 w-6 h-6 flex items-center justify-center text-gray-500 hover:text-gray-700 hover:bg-white/50 rounded-full transition-colors"
          aria-label="Close notification"
        >
          ✕
        </button>

        {/* Content */}
        <div className="flex flex-col justify-center pr-8">
          {/* Optional icon */}
          <div className="flex items-start gap-3">
            <span className="text-2xl flex-shrink-0" aria-hidden="true">
              {icons[type]}
            </span>
            <div className="flex-1">
              <h1 className="font-bold text-lg sm:text-xl md:text-2xl leading-tight mb-1">
                {title}
              </h1>
              {subTitle && (
                <p className="text-sm sm:text-base text-gray-600 opacity-90">
                  {subTitle}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Progress bar (optional) */}
        <div 
          className="absolute bottom-0 left-0 h-1 bg-current opacity-30 rounded-b-lg"
          style={{
            animation: `shrink ${duration}ms linear forwards`,
          }}
        />
      </div>

      <style jsx>{`
        @keyframes shrink {
          from {
            width: 100%;
          }
          to {
            width: 0%;
          }
        }
      `}</style>
    </div>
  );
}