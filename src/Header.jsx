import React, { useState, useEffect, useRef } from "react";
import { useLocation, Link } from "react-router-dom";
import { User, Share2, CheckCircle } from "lucide-react";
import { useUser } from "./Components/auth/UserContext"; // Fixed import path

const Header = () => {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileRef = useRef(null);
  const location = useLocation();
  const { user, isAuthenticated, logout } = useUser();
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString());

  useEffect(() => { console.log("User data in Header:", user); }, [user]);
  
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

  // Update current time every second
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Display name based on the API response structure
  const getUserDisplayName = () => {
    if (!user) return "Guest";
    
    // Check if user has complete_signup data with first_name (at root level)
    if (user.complete_signup && user.complete_signup.first_name) {
      return `${user.complete_signup.first_name} ${user.complete_signup.last_name || ''}`.trim();
    }
    
    // Check if user object has first_name directly
    if (user.first_name) {
      return `${user.first_name} ${user.last_name || ''}`.trim();
    }
    
    // Check if user has firstName (normalized version)
    if (user.firstName) {
      return `${user.firstName} ${user.lastName || ''}`.trim();
    }
    
    // Fallback to email
    if (user.email) return user.email.split("@")[0];
    
    return "Guest";
  };

  // Check if profile is complete based on API structure
  const isProfileComplete = () => {
    return user && user.complete_signup && Object.keys(user.complete_signup).length > 0;
  };

  // Check if user has email verified
  const isEmailVerified = () => {
    return user && user.email; // Simple check
  };

  // Check if user has signed up
  const hasSignedUp = () => {
    return user && user.signup && user.signup.exists;
  };

  const pathSegments = location.pathname.split("/").filter(Boolean);
  const showBreadcrumb = location.pathname !== "/swap";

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
                        {user.email && (
                          <p className="text-xs text-gray-500 truncate">
                            {user.email}
                          </p>
                        )}
                      </div>
                      {isEmailVerified() && (
                        <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                      )}
                    </div>
                  </div>

                  {/* Profile Completion Status */}
                  <div className="px-4 py-2 border-b border-gray-100">
                    <div className="text-xs text-gray-600 mb-2">
                      Account Status:
                    </div>
                    <div className="space-y-1">
                      {isProfileComplete() && (
                        <div className="flex items-center text-green-600">
                          <CheckCircle className="w-3 h-3 mr-2" />
                          <span className="text-xs">Profile Complete</span>
                        </div>
                      )}
                      {hasSignedUp() && (
                        <div className="flex items-center text-green-600">
                          <CheckCircle className="w-3 h-3 mr-2" />
                          <span className="text-xs">Account Created</span>
                        </div>
                      )}
                      {isEmailVerified() && (
                        <div className="flex items-center text-green-600">
                          <CheckCircle className="w-3 h-3 mr-2" />
                          <span className="text-xs">Email Verified</span>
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

                    {/* Admin check - adjust based on your actual admin detection logic */}
                    {(user.isAdmin || (user.complete_signup && user.complete_signup.is_staff)) && (
                      <Link
                        to="/admin"
                        className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                        onClick={() => setShowProfileMenu(false)}
                      >
                        Admin Panel
                      </Link>
                    )}

                    <button
                      onClick={() => {
                        setShowProfileMenu(false);
                        logout();
                      }}
                      className="w-full text-left flex items-center px-4 py-2 text-sm text-red-600 hover:bg-gray-50"
                    >
                      Logout
                    </button>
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