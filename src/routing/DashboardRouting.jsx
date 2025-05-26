/** @format */
import React from "react";
import { Routes, Route, Outlet, Navigate } from "react-router-dom";

import Sidebar from "../Components/../Sidebar";
import Header from "../Components/../Header";
import Footer from "../Components/../Footer";

// Page Components (Main content area)
import Swap from "../pages/Swap";
import ExchangeRates from "../pages/ExchangeRates";
import Transaction from "../pages/Transaction";
import Logout from "../pages/Logout";
import DeliveryMethod from "../pages/DeliveryMethod";
import BankTransfer from "../pages/BankTransfer";
import MobileMoney from "../pages/MobileMoney";
import Cash from "../pages/Cash";
import PaymentMethod from "../pages/PaymentMethod";
import SettingsRoutes from "./SettingsRoutes";

const SwapLayout = () => (
  <div>
    <Outlet /> {/* renders /swap, /swap/delivery-method, etc. */}
  </div>
);

const DeliveryMethodLayout = () => (
  <div>
    <Outlet /> {/* renders /swap/delivery-method/* */}
  </div>
);

const DashboardRouting = () => {
  return (
    <div className="flex">
      {/* Sidebar fixed on the left */}
      <aside>
        <div className="fixed top-0 left-0 h-screen z-20">
          <Sidebar />
        </div>
      </aside>

      {/* Content area shifted right by sidebar width (320px) */}
      <div className="flex flex-col flex-1 min-h-screen ml-[300px]">
        {/* Header fixed on top */}
        <div className="fixed top-0 left-[320px] right-0 z-10">
          <Header />
        </div>

        {/* Main content under header */}
        <div className="pt-16 pb-0 flex-1 overflow-y-auto px-4">
          <Routes>
            <Route path="/" element={<Navigate to="swap" replace />} />

            <Route path="swap" element={<SwapLayout />}>
              <Route index element={<Swap />} />
              <Route path="payment-method" element={<PaymentMethod />} />
              <Route path="delivery-method" element={<DeliveryMethodLayout />}>
                <Route index element={<DeliveryMethod />} />
                <Route path="bank-transfer" element={<BankTransfer />} />
                <Route path="mobile-money" element={<MobileMoney />} />
                <Route path="cash" element={<Cash />} />
              </Route>
            </Route>

            <Route path="exchange-rates" element={<ExchangeRates />} />
            <Route path="transactions" element={<Transaction />} />
            <Route path="settings/*" element={<SettingsRoutes />} />
            <Route path="logout" element={<Logout />} />
          </Routes>
        </div>

        {/* Footer always visible at bottom */}
        <Footer />
      </div>
    </div>
  );
};

export default DashboardRouting;
