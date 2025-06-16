import React from 'react';
import PropTypes from 'prop-types';

const Avatar = ({ src, alt, size, status, className }) => {
  const sizeClasses = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-10 h-10',
  };
  
  return (
    <div className={`relative ${className}`}>
      <div className={`${sizeClasses[size]} rounded-full overflow-hidden flex items-center justify-center bg-blue-100 text-blue-800`}>
        {src ? (
          <img src={src} alt={alt} className="w-full h-full object-cover" />
        ) : (
          <span className="text-xs font-medium">{alt.substring(0, 2).toUpperCase()}</span>
        )}
      </div>
      {status && (
        <div className={`absolute bottom-0 right-0 w-2 h-2 rounded-full ${
          status === 'active' ? 'bg-green-500' : 'bg-gray-300'
        }`} />
      )}
    </div>
  );
};

Avatar.propTypes = {
  src: PropTypes.string,
  alt: PropTypes.string.isRequired,
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  status: PropTypes.oneOf(['active', 'inactive', null]),
  className: PropTypes.string,
};

Avatar.defaultProps = {
  src: null,
  size: 'md',
  status: null,
  className: '',
};

export default Avatar;