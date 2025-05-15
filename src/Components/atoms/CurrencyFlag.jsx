import React from 'react';
import PropTypes from 'prop-types';

const CurrencyFlag = ({ code, size, className }) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  };
  
  const renderFlag = () => {
    switch (code) {
      case 'USD':
        return (
          <div className={`rounded-full overflow-hidden ${sizeClasses[size]}`}>
            <div className="bg-blue-500 h-1/3"></div>
            <div className="bg-white h-1/3"></div>
            <div className="bg-red-500 h-1/3"></div>
          </div>
        );
      case 'UGX':
        return (
          <div className={`rounded-full overflow-hidden bg-orange-400 flex items-center justify-center text-white text-xs ${sizeClasses[size]}`}>
            U
          </div>
        );
      default:
        return (
          <div className={`rounded-full bg-gray-200 flex items-center justify-center text-gray-600 text-xs ${sizeClasses[size]}`}>
            {code.substring(0, 1)}
          </div>
        );
    }
  };
  
  return (
    <div className={className}>
      {renderFlag()}
    </div>
  );
};

CurrencyFlag.propTypes = {
  code: PropTypes.string.isRequired,
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  className: PropTypes.string,
};

CurrencyFlag.defaultProps = {
  size: 'md',
  className: '',
};

export default CurrencyFlag;