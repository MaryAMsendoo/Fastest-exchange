import React from 'react';
import PropTypes from 'prop-types';

const Brand = ({ variant, className }) => {
  return (
    <div className={`flex items-center ${className}`}>
      <span className="text-blue-900 font-bold">Fastest</span>
      <span className="text-pink-500 text-xs">exchange</span>
    </div>
  );
};

Brand.propTypes = {
  variant: PropTypes.oneOf(['full', 'icon']),
  className: PropTypes.string,
};

Brand.defaultProps = {
  variant: 'full',
  className: '',
};

export default Brand;