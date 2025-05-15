import React from 'react';
import PropTypes from 'prop-types';

const Divider = ({ orientation, className }) => {
  return orientation === 'horizontal' ? (
    <div className={`w-full h-px bg-gray-200 ${className}`} />
  ) : (
    <div className={`h-full w-px bg-gray-200 ${className}`} />
  );
};

Divider.propTypes = {
  orientation: PropTypes.oneOf(['horizontal', 'vertical']),
  className: PropTypes.string,
};

Divider.defaultProps = {
  orientation: 'horizontal',
  className: '',
};

export default Divider;
