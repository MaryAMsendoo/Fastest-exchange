/** @format */
import React, { useState, useEffect, useRef } from "react";
import { useLocation, Link } from "react-router-dom";
import { User, Share2, CheckCircle } from "lucide-react";
// import { useUser } from "./Components/auth/UserContext"; 

const Header = () => {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileRef = useRef(null);
  const location = useLocation();
  // const { user } = useUser();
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

  // updatin current time
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString());
    }, 1000);

    return () => clearInterval(interval);
  }, []);


  // Add safety check for user
  // if (!user) {
  //   return (
  //     <header className="bg-white shadow fixed top-0 left-4 right-0 pl-14 md:pl-80 pr-3 pt-3 pb-2 ">
  //       <div className="flex flex-row justify-between md:items-start gap-2">
  //         <div className="flex flex-col">
  //           <span className="font-semibold text-base text-gray-900">
  //             Loading...
  //           </span>
  //         </div>
  //       </div>
  //     </header>
  //   );
  // }

  return (
    <header className="bg-white shadow fixed top-0 left-4 right-0 pl-14 md:pl-80 pr-3 pt-3 pb-2 ">
      <div className="flex flex-row justify-between md:items-start gap-2">
        {/* Left Side */}
        <div className="flex flex-col">
          <span className="font-semibold text-base text-gray-900">
            {/* Hi {user.firstName} */} Hi
          </span>
          <span className="text-xs text-gray-500">{currentTime}</span>

          {/* Breadcrumb on mobile too */}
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

        {/* Right Side */}
        <div className="flex items-center space-x-4 pr-8 self-start md:self-auto mt-2 md:mt-0" ref={profileRef}>
          <div className="relative">
            <div
              onClick={toggleProfileMenu}
              className={`cursor-pointer bg-[#E6E9EE] rounded-full h-8 w-8 flex items-center justify-center transition ring-offset-2 ${showProfileMenu ? 'ring-2 ring-blue-500' : ''}`}
            >
              <User className="h-5 w-5 text-gray-700" />
            </div>

            {showProfileMenu && (
              <div className="absolute right-0 mt-2 w-50 bg-white shadow-lg  rounded-md py-2 z-50">
                <div className="px-4 py-2 flex items-center space-x-2 text-sm text-gray-700">
                  <User className="w-4 h-4 " />
                  {/* <span>{user.firstName} {user.lastName || ''}</span> */}
                  {/* {user.isVerified && <CheckCircle className="w-4 h-4 text-green-500" />} */}
                </div>
                <hr className="my-1 text-gray-200" />
                <Link
                  to="/dashboard/refferals"
                  className="px-4 py-2 flex items-center text-sm text-gray-700 hover:bg-gray-100"
                >
                  <Share2 className="w-4 h-4 mr-2" />
                  Referrals
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;