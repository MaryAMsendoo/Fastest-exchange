import React, { useState, useEffect, useRef } from "react";
import { useLocation, Link, NavLink, useNavigate } from "react-router-dom";
import { User, CheckCircle, LogOut } from "lucide-react";
import { useUser } from "./Components/auth/UserContext";

const Header = () => {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileRef = useRef(null);
  const location = useLocation();
  const { user, isAuthenticated, logout } = useUser();
  const [currentDateTime, setCurrentDateTime] = useState({
    date: "",
    time: ""
  });
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setShowProfileMenu(false);
    navigate("/login");
  }

  const toggleProfileMenu = () => setShowProfileMenu((prev) => !prev);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Format date to match "Thursday. 14 October 2025."
  const formatDate = (date) => {
    const weekday = date.toLocaleDateString('en-US', { weekday: 'long' });
    const day = date.getDate();
    const month = date.toLocaleDateString('en-US', { month: 'long' });
    const year = date.getFullYear();

    return `${weekday}. ${day} ${month} ${year}.`;
  };

  // Update current date and time
  useEffect(() => {
    const updateDateTime = () => {
      const now = new Date();
      setCurrentDateTime({
        date: formatDate(now),
        time: now.toLocaleTimeString()
      });
    };

    // Update immediately
    updateDateTime();

    // Update every second
    const interval = setInterval(updateDateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Display name based on the API response structure
  const getUserDisplayName = () => {
    if (!user) return "Guest";

    // If user.complete_signup exists (from API)
    if (user.complete_signup) {
      const first = user.complete_signup.first_name || "";
      const last = user.complete_signup.last_name || "";
      if (first || last) return `${first} ${last}`.trim();
    }

    // Handle other common property names
    if (user.first_name || user.last_name) {
      return `${user.first_name || ""} ${user.last_name || ""}`.trim();
    }

    if (user.firstName || user.lastName) {
      return `${user.firstName || ""} ${user.lastName || ""}`.trim();
    }

    // Fallback to email or Guest
    if (user.email) return user.email.split("@")[0];

    return "Guest";
  };


  const pathSegments = location.pathname.split("/").filter(Boolean);
  const showBreadcrumb = location.pathname !== "/swap";

  return (
    <header className="bg-white fixed top-0 left-4 right-0 pl-14 md:pl-24 lg:pl-80 pr-3 pt-3 mb-4 ">
      <div className="flex flex-row justify-between md:items-start gap-2">
        {/* Left Side */}
        <div className="flex flex-col">
          <span className="font-semibold text-[1.3rem] md:text-[1.5rem] text-gray-900">
            Hi {getUserDisplayName()}
          </span>
          <div className="flex max-[370px]:flex-col min-[371px]:flex-row min-[371px]:gap-2">
            <span className="text-sm text-gray-500 whitespace-nowrap">{currentDateTime.date}</span>
            <span className="text-sm text-gray-500 font-[600] whitespace-nowrap">{currentDateTime.time}</span>
          </div>

          {/* Breadcrumb */}
          {showBreadcrumb && (
            <div className="flex items-center flex-wrap space-x-2 text-sm mt-1">
              {pathSegments.map((segment, idx) => {
                const path = "/" + pathSegments.slice(0, idx + 1).join("/");
                const label =
                  segment.charAt(0).toUpperCase() +
                  segment.slice(1).replace(/-/g, " ");
                const isLast = idx === pathSegments.length - 1;

                return (
                  <span key={path} className="flex font-[500] text-[1rem] items-center space-x-2">
                    {idx > 0 && <span className="text-gray-400">{">"}</span>}
                    {isLast ? (
                      <span className="text-[var(--primary-color)] font-[600]">
                        {label}
                      </span>
                    ) : (
                      <Link to={path} className="text-gray-500">
                        {label}
                      </Link>
                    )}
                  </span>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Side - Only show if user is authenticated */}
        {isAuthenticated && (
          <div
            className="flex items-center space-x-4 pr-8 self-start md:self-auto mt-2 md:mt-0"
            ref={profileRef}
          >
            <div className="relative">
              <div
                onClick={toggleProfileMenu}
                className={`cursor-pointer bg-[#E6E9EE] rounded-full h-8 w-8 flex items-center justify-center transition ring-offset-2 ${showProfileMenu ? "ring-2 ring-blue-500" : ""
                  }`}
              >
                <User className="h-5 w-5 text-gray-700" />
              </div>

              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-60 bg-white shadow-lg rounded-md py-2 z-50 border border-gray-200">
                  <div className="px-2 py-3 border-b border-gray-100">
                    <div className="flex items-center space-x-3">
                      <div className="bg-[#E6E9EE] rounded-full h-10 w-10 flex items-center justify-center">
                        <User className="h-5 w-5 text-gray-700" />
                      </div>
                      <NavLink to="/dashboard/settings" className="flex- cursor-pointer min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {getUserDisplayName()}
                        </p>
                        {user.email && (
                          <p className="text-xs text-gray-500 truncate">
                            {user.email}
                          </p>
                        )}
                      </NavLink>
                      {/* {user.email && (
                        <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                      )} */}
                    </div>
                  </div>

                  <div className="py-1">
                    <button
                      onClick={handleLogout}
                      className="w-full text-left flex items-center cursor-pointer px-4 py-2 text-[1rem] text-orange-600 hover:bg-gray-50"
                    >
                      <LogOut className="w-5 h-5 mr-3" />
                      Logout
                    </button>


                    {/* <Link
                      to="/dashboard/referrals"
                      className="flex items-center px-4 py-2 text-[1rem] text-gray-700 hover:bg-gray-50"
                      onClick={() => setShowProfileMenu(false)}
                    >
                      <Share2 className="w-4 h-4 mr-3" />
                      Referrals
                    </Link> */}

                    {(user.isAdmin || (user.complete_signup && user.complete_signup.is_staff)) && (
                      <Link
                        to="/admin"
                        className="flex items-center px-4 py-2 text-[1rem] text-gray-700 hover:bg-gray-50"
                        onClick={() => setShowProfileMenu(false)}
                      >
                        Admin Panel
                      </Link>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;