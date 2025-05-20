import React from 'react';
import PropTypes from 'prop-types';
import { NavLink } from 'react-router-dom';
import Icon from '../atoms/Icon';

const NavItem = ({ to, icon, label, isVertical, activeClassName, inactiveClassName }) => {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `transition-colors ${
          isActive ? activeClassName : inactiveClassName
        }`
      }
    >
      <div className={`flex ${isVertical ? 'flex-col items-center' : 'items-center'}`}>
        {icon && (
          <div className={isVertical ? 'mb-2' : 'mr-3'}>
            {typeof icon === 'string' ? <Icon name={icon} size={20} /> : icon}
          </div>
        )}
        {label && <div>{label}</div>}
      </div>
    </NavLink>
  );
};

NavItem.propTypes = {
  to: PropTypes.string.isRequired,
  icon: PropTypes.oneOfType([PropTypes.string, PropTypes.node]),
  label: PropTypes.string,
  isVertical: PropTypes.bool,
  activeClassName: PropTypes.string,
  inactiveClassName: PropTypes.string,
};

NavItem.defaultProps = {
  isVertical: false,
  activeClassName: 'bg-pink-100 text-pink-500 border-l-4 border-pink-500',
  inactiveClassName: 'text-blue-900 hover:bg-blue-100',
};

export default NavItem;