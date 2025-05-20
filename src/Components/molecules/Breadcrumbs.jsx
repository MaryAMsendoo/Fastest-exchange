
// Breadcrumbs.jsx
import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';

const Breadcrumbs = () => {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter(x => x);

  return (
    <nav className="text-sm text-gray-600">
      <ul className="flex space-x-2">
        <li>
          <NavLink to="/" className="hover:text-blue-600">Home</NavLink>
        </li>
        {pathnames.map((name, index) => {
          const to = `/${pathnames.slice(0, index + 1).join('/')}`;
          return (
            <li key={to} className="flex items-center space-x-1">
              <span>&gt;</span>
              <NavLink to={to} className="hover:text-blue-600">{name.charAt(0).toUpperCase() + name.slice(1)}</NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default Breadcrumbs;

