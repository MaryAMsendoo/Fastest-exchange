import React, { useEffect } from "react";
import TransferDetailsCard from "../Components/organisms/TransferDetailsCard";
import { Outlet, useNavigate } from "react-router-dom";
import { useUser } from "../Components/auth/UserContext";

export default function Swap() {
  const navigate = useNavigate();
  const { isAuthenticated, loading } = useUser();

  const handleContinue = () => {
    navigate("delivery-method");
  };

  // Protect route: redirect to login if not authenticated
  // useEffect(() => {
  //   if (!loading && !isAuthenticated) {
  //     navigate("/login", { replace: true });
  //   }
  // }, [loading, isAuthenticated, navigate]);

  // if (loading) {
  //   return (
  //     <div className="flex items-center justify-center h-screen">
  //       <p>Checking authentication...</p>
  //     </div>
  //   );
  // }

  return (
    <div className="md:pt-6 pt-10 px-[2.5%]">
      <h2 className="text-[var(--primary-color)] text-[1.5rem] font-[700]">
        Swap
      </h2>
      <div>
        <TransferDetailsCard onContinue={handleContinue} />
      </div>
      <Outlet />
    </div>
  );
}
