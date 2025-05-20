/** @format */

// components/Sidebar.jsx
import { useState } from "react";
import { Repeat, BarChart, List, Settings, LogOut, Menu } from "lucide-react";

const Sidebar = ({ onNavigate }) => {
  const [currentPath, setCurrentPath] = useState("/swap");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const menuItems = [
    {
      icon: <Repeat className="h-5 w-5" />,
      label: "Swap",
      path: "/swap",
      color: "bg-pink-100",
      textColor: "text-pink-500",
    },
    {
      icon: <BarChart className="h-5 w-5" />,
      label: "Exchange Rates",
      path: "/exchange-rates",
      color: "bg-blue-100",
      textColor: "text-blue-500",
    },
    {
      icon: <List className="h-5 w-5" />,
      label: "Transactions",
      path: "/transactions",
      color: "bg-blue-100",
      textColor: "text-blue-500",
    },
  ];

  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);

  const handleNavigation = (path) => {
    setCurrentPath(path);
    onNavigate?.(path);
    if (isMobileMenuOpen) setIsMobileMenuOpen(false);
  };

  const isActive = (path) => currentPath === path;

  return (
    <>
      <button
        className="fixed top-4 left-4 z-50 p-2 rounded-md bg-[#002455] text-white md:hidden"
        onClick={toggleMobileMenu}
      >
        <Menu className="h-6 w-6" />
      </button>
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
      <div className="hidden md:flex fixed h-full z-10">
        <div className="w-20 h-full flex flex-col bg-[#002455]">
          <div className="h-16 flex items-center justify-center py-4">
            <div className="bg-blue-700 rounded p-1 flex items-center justify-center">
              <span className="text-white font-bold text-sm">F</span>
            </div>
          </div>
          <div className="flex-1 flex flex-col">
            {menuItems.map((item, index) => (
              <div
                key={index}
                onClick={() => handleNavigation(item.path)}
                className={`relative w-20 h-16 flex flex-col items-center justify-center cursor-pointer ${
                  isActive(item.path) ? "border-r-4 border-pink-500" : ""
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full ${
                    isActive(item.path) ? "bg-pink-100" : item.color
                  } flex items-center justify-center`}
                >
                  <span
                    className={
                      isActive(item.path) ? "text-pink-500" : item.textColor
                    }
                  >
                    {item.icon}
                  </span>
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-col">
            <div
              onClick={() => handleNavigation("/settings")}
              className={`w-20 h-16 flex items-center justify-center cursor-pointer ${
                isActive("/settings") ? "border-r-4 border-pink-500" : ""
              }`}
            >
              <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center">
                <Settings className="h-5 w-5 text-red-500" />
              </div>
            </div>
            <div
              onClick={() => handleNavigation("/logout")}
              className={`w-20 h-16 flex items-center justify-center cursor-pointer mb-8 ${
                isActive("/logout") ? "border-r-4 border-pink-500" : ""
              }`}
            >
              <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center">
                <LogOut className="h-5 w-5 text-red-500" />
              </div>
            </div>
          </div>
        </div>
        <div className="w-60 h-full bg-[#F6FAFF] flex flex-col">
          <div className="h-16 flex items-center px-4">
            <span className="font-bold text-lg text-gray-800">
              Fastest exchange
            </span>
          </div>
          <div className="flex-1 flex flex-col">
            {menuItems.map((item, index) => (
              <div
                key={index}
                onClick={() => handleNavigation(item.path)}
                className={`h-16 flex items-center px-4 cursor-pointer ${
                  isActive(item.path) ? "bg-blue-50" : ""
                }`}
              >
                <span
                  className={`font-medium ${
                    isActive(item.path) ? "text-pink-500" : "text-gray-700"
                  }`}
                >
                  {item.label}
                </span>
              </div>
            ))}
          </div>
          <div className="flex flex-col">
            <div
              onClick={() => handleNavigation("/settings")}
              className={`h-16 flex items-center px-4 cursor-pointer ${
                isActive("/settings") ? "bg-blue-50" : ""
              }`}
            >
              <span
                className={`font-medium ${
                  isActive("/settings") ? "text-pink-500" : "text-gray-700"
                }`}
              >
                Settings
              </span>
            </div>
            <div
              onClick={() => handleNavigation("/logout")}
              className={`h-16 flex items-center px-4 cursor-pointer mb-8 ${
                isActive("/logout") ? "bg-blue-50" : ""
              }`}
            >
              <span
                className={`font-medium ${
                  isActive("/logout") ? "text-pink-500" : "text-gray-700"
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
