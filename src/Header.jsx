/** @format */
import React, { useState, useEffect, useRef } from "react";
import { useLocation, Link } from "react-router-dom";
import { User, Share2, CheckCircle } from "lucide-react";
import { useUser } from "./Components/auth/UserContext"; 

const Header = () => {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileRef = useRef(null);
  const location = useLocation();
  const { user, isAuthenticated } = useUser();
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString());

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

  const pathSegments = location.pathname.split("/").filter(Boolean);
  const showBreadcrumb = location.pathname !== "/swap";

  // Update current time
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // SAFE user data access with fallbacks
  const getUserDisplayName = () => {
    if (!user) return "Guest";
    
    // Check multiple possible property names
    const firstName = user.firstName || user.first_name || "";
    const lastName = user.lastName || user.last_name || "";
    
    if (firstName) {
      return lastName ? `${firstName} ${lastName}` : firstName;
    }
    
    // Fallback to email if no name
    const email = user.email || "";
    if (email) {
      return email.split('@')[0]; // Return username part of email
    }
    
    return "User";
  };

  // Check if user is verified - check multiple possible properties
  const isUserVerified = user?.isVerified || user?.isKycVerified || user?.verified || false;

  // Safe property checks with fallbacks
  const userEmail = user?.email || "";
  const userFirstName = user?.firstName || user?.first_name || "";
  const userLastName = user?.lastName || user?.last_name || "";
  
  // Completion status checks (with safe fallbacks)
  const isProfileComplete = user?.isProfileComplete || user?.profileComplete || false;
  const isPasswordSet = user?.isPasswordSet || user?.passwordSet || false;
  const isPinSet = user?.isPinSet || user?.pinSet || false;
  const isAdmin = user?.isAdmin || user?.admin || false;

  return (
    <header className="bg-white shadow fixed top-0 left-4 right-0 pl-14 md:pl-80 pr-3 pt-3 pb-2 ">
      <div className="flex flex-row justify-between md:items-start gap-2">
        {/* Left Side */}
        <div className="flex flex-col">
          <span className="font-semibold text-base text-gray-900">
            Hi {getUserDisplayName()}
          </span>
          <span className="text-xs text-gray-500">{currentTime}</span>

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
                  <span key={path} className="flex items-center space-x-2">
                    {idx > 0 && <span className="text-gray-400">{">"}</span>}
                    {isLast ? (
                      <span className="text-[#002455] font-medium">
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
          <div className="flex items-center space-x-4 pr-8 self-start md:self-auto mt-2 md:mt-0" ref={profileRef}>
            <div className="relative">
              <div
                onClick={toggleProfileMenu}
                className={`cursor-pointer bg-[#E6E9EE] rounded-full h-8 w-8 flex items-center justify-center transition ring-offset-2 ${showProfileMenu ? 'ring-2 ring-blue-500' : ''}`}
              >
                <User className="h-5 w-5 text-gray-700" />
              </div>

              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-60 bg-white shadow-lg rounded-md py-2 z-50 border border-gray-200">
                  {/* User Info Section */}
                  <div className="px-4 py-3 border-b border-gray-100">
                    <div className="flex items-center space-x-3">
                      <div className="bg-[#E6E9EE] rounded-full h-10 w-10 flex items-center justify-center">
                        <User className="h-5 w-5 text-gray-700" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {getUserDisplayName()}
                        </p>
                        {userEmail && (
                          <p className="text-xs text-gray-500 truncate">{userEmail}</p>
                        )}
                      </div>
                      {isUserVerified && (
                        <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                      )}
                    </div>
                  </div>
                  
                  {/* Profile Completion Status */}
                  <div className="px-4 py-2 border-b border-gray-100">
                    <div className="text-xs text-gray-600 mb-2">Account Status:</div>
                    <div className="space-y-1">
                      {isProfileComplete && (
                        <div className="flex items-center text-green-600">
                          <CheckCircle className="w-3 h-3 mr-2" />
                          <span className="text-xs">Profile Complete</span>
                        </div>
                      )}
                      {isPasswordSet && (
                        <div className="flex items-center text-green-600">
                          <CheckCircle className="w-3 h-3 mr-2" />
                          <span className="text-xs">Password Set</span>
                        </div>
                      )}
                      {isPinSet && (
                        <div className="flex items-center text-green-600">
                          <CheckCircle className="w-3 h-3 mr-2" />
                          <span className="text-xs">PIN Set</span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* Navigation Links */}
                  <div className="py-1">
                    <Link
                      to="/dashboard/profile"
                      className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      onClick={() => setShowProfileMenu(false)}
                    >
                      <User className="w-4 h-4 mr-3" />
                      Profile Settings
                    </Link>
                    
                    <Link
                      to="/dashboard/referrals"
                      className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      onClick={() => setShowProfileMenu(false)}
                    >
                      <Share2 className="w-4 h-4 mr-3" />
                      Referrals
                    </Link>
                    
                    {isAdmin && (
                      <Link
                        to="/admin"
                        className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                        onClick={() => setShowProfileMenu(false)}
                      >
                        <span className="w-4 h-4 mr-3">⚙️</span>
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