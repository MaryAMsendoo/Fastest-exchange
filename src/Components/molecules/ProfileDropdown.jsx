// /** @format */
import { useState, useEffect } from "react";
import { User } from "lucide-react";
// Molecule: Profile Dropdown
const ProfileDropdown = ({ name, isVerified }) => {
  const [isOpen, setIsOpen] = useState(false);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isOpen && !event.target.closest(".profile-dropdown")) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div className="relative profile-dropdown">
      <button alt='btn' onClick={() => setIsOpen(!isOpen)} className="focus:outline-none">
        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-800">
          <User size={16} />
        </div>
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-md shadow-lg py-2 z-50">
          <div className="px-4 py-2 border-b border-gray-100">
            <div className="flex items-center">
              <span className="font-medium">{name}</span>
              {isVerified && (
                <span className="ml-2 w-2 h-2 bg-green-500 rounded-full"></span>
              )}
            </div>
            <button className="mt-1 text-xs text-blue-600 hover:underline focus:outline-none">
              Referrals
            </button>
          </div>
          <ul>
            <li>
              <button alt='btn'  className="w-full text-left px-4 py-2 hover:bg-gray-50 flex items-center text-sm">
                <Settings size={16} className="mr-2 text-gray-500" />
                <span>Settings</span>
              </button>
            </li>
            <li>
              <button alt='btn' className="w-full text-left px-4 py-2 hover:bg-gray-50 flex items-center text-sm text-red-500">
                <LogOut size={16} className="mr-2" />
                <span>Logout</span>
              </button>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
};

export default ProfileDropdown;