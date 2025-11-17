/** @format */
import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Menu, X, LogOut } from "lucide-react";
import Icon from './Components/atoms/Icon';
import fastestlogo from './assets/fastestnav.png';
import swapicon from "./assets/svg/menu/swap.svg";
import exchangeicon from './assets/svg/menu/rates.svg';
import transactionicon from './assets/svg/menu/transactions.svg';
import settingsicon from './assets/svg/menu/settings.svg';
import fastestExchange from './assets/fastestEx.png';

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [hoveredItem, setHoveredItem] = useState(null);
  const sidebarRef = useRef();

  const menuItems = [
    {
      icon: <img src={swapicon} alt="swap-icon" className="w-7 h-7" />,
      label: "Swap",
      path: "/dashboard/swap",
      textColor: "text-blue-500",
    },
    {
      icon: <img src={exchangeicon} alt="exchange-icon" className="h-10" />,
      label: "Exchange Rates",
      path: "/dashboard/exchange-rates",
      textColor: "text-blue-500",
    },
    {
      icon: <img src={transactionicon} alt="transaction-icon" className="w-full h-10" />,
      label: "Transactions",
      path: "/dashboard/transactions",
      textColor: "text-blue-500",
    },
    {
      icon: <div className="w-6 h-6 flex items-center justify-center"><Icon name="notification" size={18} color="white" /></div>,
      label: "Notifications",
      path: "/dashboard/notifications",
      textColor: "text-blue-500",
    },
  ];

  const handleNavigation = (path) => {
    navigate(path);
    setIsMobileMenuOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (
        isMobileMenuOpen &&
        sidebarRef.current &&
        !sidebarRef.current.contains(e.target)
      ) {
        setIsMobileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [isMobileMenuOpen]);

  return (
    <>
      {/* Toggle Button for Mobile */}
      <button
        className="fixed top-4 left-5 z-50 p-2 rounded-md cursor-pointer text-black md:hidden"
        onClick={() => setIsMobileMenuOpen(true)}
      >
        <Menu className="h-6 w-6" />
      </button>

      {/* Sidebar */}
      <div
        ref={sidebarRef}
        className={`fixed top-0 left-0 z-50 h-full bg-white shadow-lg transition-all duration-300 flex ${isMobileMenuOpen ? "translate-x-0 w-[320px]" : "-translate-x-full w-[320px]"
          } md:translate-x-0 md:w-[80px] lg:w-[320px]`}
      >
        {/* Icon Column */}
        <div className="w-[80px] h-full flex flex-col bg-[var(--primary-color)]">
          <div className="h-16 flex items-center justify-center py-4 relative">
            <img src={fastestlogo} className="h-8 w-8" alt="fastest logo" />
            {isMobileMenuOpen && (
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="absolute -right-[230px] cursor-pointer top-4 md:hidden"
              >
                <X className="w-6 h-6 bg-blue-50 rounded-full shadow-md text-black" />
              </button>
            )}
          </div>

          <div className="flex-1 flex flex-col">
            {menuItems.map((item, index) => (
              <div
                key={index}
                onClick={() => handleNavigation(item.path)}
                onMouseEnter={() => setHoveredItem(index)}
                onMouseLeave={() => setHoveredItem(null)}
                className={`relative w-full h-16 flex flex-col items-center justify-center cursor-pointer transition-all duration-800 ease-in-out transform
                  ${isActive(item.path) ? "border-r-4 border-pink-500" : "border-r-4 border-[#2BD5FF]"}`}
              >
                <div className="w-7 h-7 flex items-center justify-center">
                  <span className={isActive(item.path) ? "text-pink-500" : item.textColor}>
                    {item.icon}
                  </span>
                </div>

                {/* Tooltip for tablet/mini laptop */}
                {hoveredItem === index && (
                  <div className="hidden md:block lg:hidden absolute left-[80px] bg-[var(--primary-color)] text-white px-3 py-2 rounded-md text-sm whitespace-nowrap z-50 shadow-lg">
                    {item.label}
                    <div className="absolute top-1/2 -left-1 transform -translate-y-1/2 w-2 h-2  bg-[var(--primary-color)] rotate-45"></div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Footer Icons */}
          <div className="flex flex-col">
            <div
              onClick={() => handleNavigation("/dashboard/settings")}
              onMouseEnter={() => setHoveredItem('settings')}
              onMouseLeave={() => setHoveredItem(null)}
              className={`relative w-full h-16 flex flex-col items-center justify-center cursor-pointer ${isActive("/dashboard/settings") ? "border-r-4 border-pink-500" : "border-r-4 border-[#2BD5FF]"
                }`}
            >
              <div className="w-8 h-8 flex items-center justify-center">
                <img src={settingsicon} alt="Settings" />
              </div>

              {/* Tooltip for Settings */}
              {hoveredItem === 'settings' && (
                <div className="hidden md:block lg:hidden absolute left-[80px] bg-[var(--primary-color)] text-white px-3 py-2 rounded-md text-sm whitespace-nowrap z-50 shadow-lg">
                  Settings
                  <div className="absolute top-1/2 -left-1 transform -translate-y-1/2 w-2 h-2  bg-[var(--primary-color)] rotate-45"></div>
                </div>
              )}
            </div>

            <div
              onClick={() => handleNavigation("/dashboard/logout")}
              onMouseEnter={() => setHoveredItem('logout')}
              onMouseLeave={() => setHoveredItem(null)}
              className={`relative w-full h-16 flex flex-col items-center justify-center cursor-pointer ${isActive("/dashboard/logout") ? "" : "border-r-4 border-pink-500"
                }`}
            >
              <div className="w-8 h-8 flex items-center justify-center">
                <LogOut className="h-7 w-7 text-orange-600" />
              </div>

              {/* Tooltip for Logout */}
              {hoveredItem === 'logout' && (
                <div className="hidden md:block lg:hidden absolute left-[80px] bg-[var(--primary-color)] text-white px-3 py-2 rounded-md text-sm whitespace-nowrap z-50 shadow-lg">
                  Logout
                  <div className="absolute top-1/2 -left-1 transform -translate-y-1/2 w-2 h-2  bg-[var(--primary-color)] rotate-45"></div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Labels Column - Hidden on md, visible on mobile and lg+ */}
        <div className="flex-1 h-full bg-[#F6FAFF] flex flex-col md:hidden lg:flex">
          <div className="h-16 flex items-center px-4">
            <img src={fastestExchange} alt="fastest logo" className="w-24 md:w-40" />
          </div>
          <div className="flex-1 flex flex-col">
            {menuItems.map((item, index) => (
              <div
                key={index}
                onClick={() => handleNavigation(item.path)}
                className={`h-16 flex items-center px-4 cursor-pointer ${isActive(item.path) ? "bg-pink-100" : ""
                  }`}
              >
                <span
                  className={`font-bold ${isActive(item.path)
                      ? "text-pink-500"
                      : "text-gray-700 font-[3,0] text-[.9rem]"
                    }`}
                >
                  {item.label}
                </span>
              </div>
            ))}
          </div>
          <div className="flex flex-col">
            <div
              onClick={() => handleNavigation("/dashboard/settings")}
              className={`h-16 flex items-center px-4 cursor-pointer ${isActive("/dashboard/settings") ? "bg-pink-100" : ""
                }`}
            >
              <span
                className={`font-bold ${isActive("/dashboard/settings")
                    ? "text-pink-500"
                    : "text-gray-700 text-sm"
                  }`}
              >
                Settings
              </span>
            </div>
            <div
              onClick={() => handleNavigation("/dashboard/logout")}
              className={`h-16 flex items-center px-4 cursor-pointer bg-red-100 ${isActive("/dashboard/logout") ? "bg-red-100" : ""
                }`}
            >
              <span className={`font-bold cursor-pointer text-red-600`}>
                Logout
              </span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;