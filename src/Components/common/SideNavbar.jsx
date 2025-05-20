import { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import fastestlogo from "../../assets/fastestnav.png";
import fastestlogo2 from "../../assets/Group 1.png";
import swapsymbol from "../../assets/bitcoin-icons_transactions-filled.png";
import exchangesymbol from "../../assets/ri_swap-line.png";
import transactionsymbol from "../../assets/bitcoin-icons_exchange-filled.png";
import settingsicon from "../../assets/setting-icon.png";
import activeicon from "../../assets/tick-icon.png";

export default function SideNavbar() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  const location = useLocation();

  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth < 524);
      setSidebarOpen(window.innerWidth >= 524);
    };

    checkIfMobile();
    window.addEventListener('resize', checkIfMobile);

    return () => {
      window.removeEventListener('resize', checkIfMobile);
    };
  }, []);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className="flex flex-col">
      {/* Fixed Top Navbar */}
      <Navbar 
        toggleSidebar={toggleSidebar} 
        sidebarOpen={sidebarOpen} 
      />

      <div className="overflow-hidden">
        {/* Sidebar */}
        <Sidebar 
          isOpen={sidebarOpen} 
          toggleSidebar={toggleSidebar} 
        />
      </div>
    </div>
  );
}



function Sidebar({ isOpen, toggleSidebar }) {
  return (
    <div
      className={`fixed h-full z-20 transition-all duration-300 ease-in-out flex ${
        isOpen ? "left-0" : "-left-64"
      } bottom-0 lg:left-0`}
    >
      {/* Icon column */}
      <div className="w-16 bg-[#002455] flex flex-col h-full">
        <div className="flex items-center justify-center h-16">
          <div className="w-[30px]">
            <img src={fastestlogo} alt="fastest logo" />
          </div>
        </div>

        <nav className="flex-1 mt-4">
          <NavLink
            to="/swap"
            className="flex justify-center py-5 cursor-pointer relative"
          >
            <div className="w-[30px]">
              <img src={swapsymbol} alt="coin symbol" />
            </div>
          </NavLink>

          <NavLink
            to="/exchangerates"
            className="flex justify-center py-5 cursor-pointer relative"
          >
            <div className="w-[25px]">
              <img src={exchangesymbol} alt="exchange symbol" />
            </div>
          </NavLink>

          <NavLink
            to="/transactions"
            className="flex justify-center py-5 cursor-pointer relative"
          >
            <div className="w-[30px]">
              <img src={transactionsymbol} alt="transaction symbol" />
            </div>
          </NavLink>
        </nav>

        <NavLink
          to="/setting"
          className="flex justify-center py-4 border-t border-[#001430] cursor-pointer"
        >
          <div className="bg-gray-200 rounded-full h-10 w-10 flex items-center justify-center text-sm">
            👤
          </div>
        </NavLink>
      </div>

      {/* Text column */}
      <div className="w-48 bg-blue-50 text-[#002455] flex flex-col h-full">
        <div className="flex items-center h-16 pl-4">
          <img src={fastestlogo2} className="w-[100px]" alt="fastest logo" />
        </div>

        <nav className="flex-1 mt-4">
          <NavLink
            to="/swap"
            className={({ isActive }) => `
            flex items-center px-4 py-5 cursor-pointer transition-colors
            ${
              isActive
                ? "bg-pink-100 text-pink-500 border-l-4 border-pink-500"
                : "text-blue-900 hover:bg-blue-100"
            }
          `}
          >
            <div className="font-medium">Swap</div>
          </NavLink>

          <NavLink
            to="/exchangerates"
            className={({ isActive }) => `
            flex items-center px-4 py-5 cursor-pointer transition-colors
            ${
              isActive
                ? "bg-pink-100 text-pink-500 border-l-4 border-pink-500"
                : "text-[#002455] hover:bg-blue-100"
            }
          `}
          >
            <div className="font-medium">Exchange Rates</div>
          </NavLink>

          <NavLink
            to="/transactions"
            className={({ isActive }) => `
            flex items-center px-4 py-5 cursor-pointer transition-colors
            ${
              isActive
                ? "bg-pink-100 text-pink-500 border-l-4 border-pink-500"
                : "text-blue-900 hover:bg-blue-100"
            }
          `}
          >
            <div className="font-medium">Transactions</div>
          </NavLink>
        </nav>

        <div className="p-4 border-t text-[.8rem] font-bold text-[#002455] bg-[#CED8E7] border-gray-200">
          <div className="flex items-center">
            <NavLink
              to="/setting"
              className="text-blue-900 font-medium cursor-pointer"
            >
              Ilyerunum Gideon
            </NavLink>
            <div className="ml-2 text-green-500 text-xs">
              <img src={activeicon} alt="active" className="w-3" />
            </div>
            <NavLink
              to="/setting"
              className="ml-auto text-[#002455] bg-[#F6FAFF] rounded p-1 hover:text-blue-800"
            >
              <div className="w-[20px]">
                {/* <a href="">Log out</a> */}
                <img src={settingsicon} alt="setting" />
              </div>
            </NavLink>
          </div>
        </div>
      </div>

      {isOpen && (
        <button
          className="lg:hidden absolute -right-10 top-4 bg-white rounded-full w-8 h-8 shadow-md flex items-center justify-center"
          onClick={toggleSidebar}
        >
          ✖
        </button>
      )}
    </div>
  );
}

function Navbar({ toggleSidebar, sidebarOpen, pageTitle }) {
  return (
    <header className="bg-white p-4 fixed top-0 left-0 right-0 lg:ml-[2%] ml-[5%] md:pr-[5%] lg:pl-[24%] h-16">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <button 
            className="lg:hidden mr-4 text-gray-500 hover:text-gray-700"
            onClick={toggleSidebar}
          >
            {sidebarOpen ? '' : '☰'}
          </button>

          

          <div className="ml-4 text-[1.8rem] text-[#002455] font-[700]">
            {pageTitle}
          </div>
        </div>
      </div>
    </header>
  );
}
