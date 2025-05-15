/** @format */

import React, { useState, useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";
import fastestlogo from "../../assets/fastestnav.png";
import swapsymbol from "../../assets/bitcoin-icons_exchange-filled.png";

const SideNavbar = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth < 524);
      setSidebarOpen(window.innerWidth >= 524);
    };

    checkIfMobile();
    window.addEventListener("resize", checkIfMobile);

    return () => {
      window.removeEventListener("resize", checkIfMobile);
    };
  }, []);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className="flex flex-col">
      {/* Corrected className below */}
      <div
        className={`fixed h-full z-20 transition-all duration-300 ease-in-out flex ${
          sidebarOpen ? "left-0" : "-left-64"
        } bottom-0 lg:left-0`}
      >
        <div className="w-16 bg-[#002455] flex flex-col h-full">
          <div className="flex items-center justify-center h-16">
            <div className="w-[30px]">
              <img src={fastestlogo} alt="fastest logo" />
            </div>
          </div>
          <nav className="flex-1 mt-4">
            <NavLink
              to="/swap"
              className="flex justify-center py-5 cursor-pointer"
            >
              <div className="w-[30px]">
                <img src={swapsymbol} alt="coin symbol" />
              </div>
            </NavLink>
          </nav>
        </div>
      </div>

      {isMobile && (
        <button
          className="lg:hidden absolute -right-10 top-4 bg-white rounded-full w-8 h-8 shadow-md flex items-center justify-center"
          onClick={toggleSidebar}
        >
          ✖
        </button>
      )}
    </div>
  );
};

export default SideNavbar;
