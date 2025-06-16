import { Banknote, Landmark, LogOut } from 'lucide-react'
import React from 'react'
import { NavLink, useLocation } from 'react-router-dom';

const DeliveryOptions = () => {
  const location = useLocation(); 

  // Helper function to check if current path includes the route
  const isPathActive = (path) => {
    return location.pathname.includes(path);
  };

  return (
    <div>
      <div className="grid md:grid-cols-3 grid-cols-1 gap-6 text-[var(--primary-color)] text-[.9rem] font-[600] mt-5">
        
        {/* Bank Transfer Option */}
        <NavLink
          to="bank-transfer"
          className={() => 
            `flex gap-2 p-2 rounded border-2 cursor-pointer transition-colors no-underline ${
              isPathActive("bank-transfer") ? 'bg-blue-100 border-blue-500 text-blue-700' : 'border-gray-200 hover:bg-gray-100'
            }`
          }
        >
          <Landmark />
          <h5 className="text-current">Bank Transfer</h5>
        </NavLink>

        {/* Mobile Money Option */}
        <NavLink
          to="mobile-money"
          className={() => 
            `flex gap-2 p-2 rounded border-2 cursor-pointer transition-colors no-underline ${
              isPathActive("mobile-money") ? 'bg-blue-100 border-blue-500 text-blue-700' : 'border-gray-200 hover:bg-gray-100'
            }`
          }
        >
          <LogOut />
          <h5 className="text-current">Mobile Money</h5>
        </NavLink>

        {/* Cash Option */}
        <NavLink
          to="cash"
          className={() => 
            `flex gap-2 p-2 rounded border-2 cursor-pointer transition-colors no-underline ${
              isPathActive("cash") ? 'bg-blue-100 border-blue-500 text-blue-700' : 'border-gray-200 hover:bg-gray-100'
            }`
          }
        >
          <Banknote />
          <h5 className="text-current">Cash</h5>
        </NavLink>

      </div>
    </div>
  );
};

export default DeliveryOptions;
