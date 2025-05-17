/** @format */
import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Repeat, BarChart, List, Settings, LogOut, Menu } from "lucide-react";
import fastestlogo from './assets/fastestnav.png'
import swapicon from "./assets/ri_swap-line.png";
import exchangeicon from './assets/bitcoin-icons_exchange-filled.png';
import transactionicon from './assets/bitcoin-icons_transactions-filled.png';

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const menuItems = [
    {
      icon: <img src={swapicon} alt="swap-icon" />,
      label: "Swap",
      path: "/dashboard/swap",
      color: "bg-pink-100",
      textColor: "text-pink-500",
    },
    {
      icon: <img src={exchangeicon} alt="exchange-icon" />,
      label: "Exchange Rates",
      path: "/dashboard/exchange-rates",
      color: "bg-blue-100",
      textColor: "text-blue-500",
    },
    {
      icon: <img src={transactionicon} alt="exchange-icon" />,
      label: "Transactions",
      path: "/dashboard/transactions",
      color: "bg-blue-100",
      textColor: "text-blue-500",
    },
  ];

  const handleNavigation = (path) => {
    navigate(path);
    setIsMobileMenuOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <>
      {/* Mobile Toggle Button */}
      <button
        className="fixed top-4 left-4 z-50 p-2 rounded-md bg-[#002455] text-white md:hidden"
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      >
        <Menu className="h-6 w-6" />
      </button>

      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-gray bg-opacity-50 z-40 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar Layout */}
      <div className="hidden md:flex fixed h-full w-[320px] z-10">
        {/* Icons Bar */}
        <div className="w-15 h-full flex flex-col bg-[#002455]">
          <div className="h-16 flex items-center justify-center py-4">
            <div className="rounded p-1 flex items-center justify-center">
              <img src={fastestlogo} className="h-8 w-8" alt="fastest logo" />
            </div>
          </div>

          <div className="flex-1 flex flex-col">
            {menuItems.map((item, index) => (
              <div
                key={index}
                onClick={() => handleNavigation(item.path)}
                className={`relative w-15 h-16 flex flex-col items-center justify-center cursor-pointer ${
                  isActive(item.path) ? "border-r-4 border-pink-500 " : ""
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full ${
                    isActive(item.path) ? "" : item.color
                  } flex items-center justify-center`}
                >
                  <span
                    className={
                      isActive(item.path) ? "text-pink-500 " : item.textColor
                    }
                  >
                    {item.icon}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Footer Icons */}
          <div className="flex flex-col">
            <div
              onClick={() => handleNavigation("/dashboard/settings")}
              className={`w-15 h-16 flex items-center justify-center cursor-pointer ${
                isActive("/dashboard/settings")
                  ? "border-r-4 border-pink-500"
                  : ""
              }`}
            >
              <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center">
                <Settings className="h-5 w-5 text-blue-600" />
              </div>
            </div>
            <div
              onClick={() => handleNavigation("/dashboard/logout")}
              className={`w-15 h-16 flex items-center justify-center cursor-pointer mb-8 ${
                isActive("/dashboard/logout")
                  ? "border-r-4 border-pink-500"
                  : ""
              }`}
            >
              <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center">
                <LogOut className="h-5 w-5 text-blue-500" />
              </div>
            </div>
          </div>
        </div>

        {/* Labels Section */}
        <div className="w-55 h-full bg-[#F6FAFF] flex flex-col">
          <div className="h-16 flex items-center px-4">
            <span className="font-bold text-[38px] text-blue-950 italic">
              Fastest{" "}
              <span className="text-pink-600 text-[10px]">.exchange</span>
            </span>
          </div>
          <div className="flex-1 flex flex-col">
            {menuItems.map((item, index) => (
              <div
                key={index}
                onClick={() => handleNavigation(item.path)}
                className={`h-16 flex items-center px-4 cursor-pointer ${
                  isActive(item.path) ? "bg-pink-100" : ""
                }`}
              >
                <span
                  className={`font-bold ${
                    isActive(item.path)
                      ? "text-pink-500 "
                      : "text-gray-700 font-medium text-sm"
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
              className={`h-16 flex items-center px-4 cursor-pointer ${
                isActive("/dashboard/settings") ? "bg-pink-100" : ""
              }`}
            >
              <span
                className={`font-bold ${
                  isActive("/dashboard/settings")
                    ? "text-pink-500"
                    : "text-gray-700 font-medium  text-sm"
                }`}
              >
                Settings
              </span>
            </div>
            <div
              onClick={() => handleNavigation("/dashboard/logout")}
              className={`h-16 flex items-center px-4 cursor-pointer mb-8 ${
                isActive("/dashboard/logout") ? "bg-pink-100" : ""
              }`}
            >
              <span
                className={`font-bold ${
                  isActive("/dashboard/logout")
                    ? "text-pink-500"
                    : "text-gray-700 font-medium text-sm"
                }`}
              >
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
