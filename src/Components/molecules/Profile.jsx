import React from "react";
import avater from "../../assets/avater.png";
import activesymbol from "../../assets/activesymbol.png";
import { useUser } from "../auth/UserContext"; // adjust path if needed

export default function Profile() {
  const { user } = useUser(); // get user from context

  // Display name from different possible structures
  const getUserDisplayName = () => {
    if (!user) return "Guest";

    if (user.complete_signup?.first_name) {
      return `${user.complete_signup.first_name} ${user.complete_signup.last_name || ""}`.trim();
    }

    if (user.first_name) {
      return `${user.first_name} ${user.last_name || ""}`.trim();
    }

    if (user.firstName) {
      return `${user.firstName} ${user.lastName || ""}`.trim();
    }

    if (user.email) return user.email.split("@")[0];

    return "Guest";
  };

  // Helper: Display city
  const getUserCity = () => {
    if (!user) return "Unknown City"; // Add null check for user
    if (user.complete_signup?.town_city) return user.complete_signup.town_city;
    return "Unknown City";
  };

  // Helper: Display country
  const getUserCountry = () => {
    if (!user) return "Unknown Country"; // Add null check for user
    if (user.complete_signup?.country) return user.complete_signup.country;
    return "Unknown Country";
  };

  const displayName = getUserDisplayName();
  const displayCity = getUserCity();
  const displayCountry = getUserCountry();

  console.log("User data in Profile:", user);

  return (
    <div className="flex justify-between rounded border border-[#DAE0FD] p-2">
      <div className="flex gap-4">
        <div className="md:h-[65px] md:w-[65px] h-[50px] w-[50px] rounded-full bg-[#DAE0FD] flex items-center justify-center">
          <img
            src={avater}
            alt="profile"
            
          />
        </div>
        <div className="md:pt-3 pt-1 text-[#555D68]">
          <p className="text-[1.1rem] font-[700] flex gap-x-1">
            <span>{displayName}</span>
            {user && (
              <span>
                <img
                  src={activesymbol}
                  alt="active"
                  className="w-[15px]"
                />
              </span>
            )}
          </p>
          <p className="text-[.8rem] text-gray-500">
            {displayCity}, {displayCountry}
          </p>
        </div>
      </div>
    </div>
  );
}