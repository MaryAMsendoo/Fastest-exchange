// src/components/organisms/Breadcrumbs.jsx
import React from 'react';
import PropTypes from 'prop-types';
import BreadcrumbItem from '../molecules/BreadcrumbItem';
import Icon from '../atoms/Icon';

const Breadcrumbs = ({ items, className }) => {
  return (
    <nav className={`flex items-center ${className}`}>
      {items.map((item, index) => (
        <React.Fragment key={index}>
          {index > 0 && (
            <Icon name="chevron-right" size={16} className="mx-2 text-gray-400" />
          )}
          <BreadcrumbItem
            label={item.label}
            href={item.href}
            isActive={index === items.length - 1}
          />
        </React.Fragment>
      ))}
    </nav>
  );
};

Breadcrumbs.propTypes = {
  items: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      href: PropTypes.string,
    })
  ).isRequired,
  className: PropTypes.string,
};

Breadcrumbs.defaultProps = {
  className: '',
};

export default Breadcrumbs;