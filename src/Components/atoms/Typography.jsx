// / src/components/atoms/Typography.jsx
import React from 'react';
import PropTypes from 'prop-types';

const Typography = ({ 
  variant, 
  children, 
  className, 
  color 
}) => {
  const variantClasses = {
    h1: 'text-3xl font-bold',
    h2: 'text-2xl font-bold',
    h3: 'text-xl font-semibold',
    h4: 'text-lg font-semibold',
    body1: 'text-base',
    body2: 'text-sm',
    caption: 'text-xs',
  };
  
  const colorClasses = {
    primary: 'text-blue-900',
    secondary: 'text-gray-700',
    muted: 'text-gray-500',
    accent: 'text-pink-500',
    white: 'text-white',
    success: 'text-green-600',
    error: 'text-red-600',
    warning: 'text-yellow-600',
  };
  
  const Element = variant.startsWith('h') ? variant : 'p';
  
  return (
    <Element className={`${variantClasses[variant]} ${colorClasses[color]} ${className}`}>
      {children}
    </Element>
  );
};

Typography.propTypes = {
  variant: PropTypes.oneOf(['h1', 'h2', 'h3', 'h4', 'body1', 'body2', 'caption']),
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
  color: PropTypes.oneOf(['primary', 'secondary', 'muted', 'accent', 'white', 'success', 'error', 'warning']),
};

Typography.defaultProps = {
  variant: 'body1',
  className: '',
  color: 'secondary',
};

export default Typography;
