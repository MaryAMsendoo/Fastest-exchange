/** @format */
import React from "react";
import { Routes, Route, Outlet, Navigate } from "react-router-dom";

import Sidebar from "../Components/../Sidebar";
import Header from "../Components/../Header";
import Footer from "../Components/../Footer";

// Page Components (Main content area)
import Swap from "../pages/Swap";
import ExchangeRates from "../pages/ExchangeRates";
import Logout from "../pages/Logout";
import SettingsRoutes from "./SettingsRoutes";
import TransactionHistory from "../pages/TransactionHistory";
import DownloadStatement from "../pages/DownloadStatement";
import BankTransfer from "../pages/BankTransfer"
import DeliveryLayout from "../pages/DeliveryLayout";
import DeliveryMethod from "../pages/DeliveryMethod";
import MobileMoney from "../pages/MobileMoney";
import MobileMoneyPaymentMethod from "../pages/MobileMoneyPaymentMethod";
import Cash from "../pages/Cash";
import CashPaymentMethod from "../pages/CashPaymentMethod";
import BankTransferPaymentMethod from "../pages/BankTransferPaymentMethod";
import Referrals from "../pages/Refferals";
import KycRequirementModal from "../Components/organisms/KycRequirementModal";

const DashboardRouting = () => {
  return (
    <div className="flex">
      <KycRequirementModal />
      {/* Sidebar fixed on the left */}
      <aside>
        <div className="fixed top-0 left-0 h-screen z-20">
          <Sidebar />
        </div>
      </aside>

      {/* Content area shifted right by sidebar width (320px) */}
      <div className="flex flex-col md:px-[1px] md:pt-2 px-5%] flex-1 min-h-screen md:ml-[300px]">
        {/* Header fixed on top */}
        <div className="fixed top-0 left-[320px] right-0 z-10">
          <Header />
        </div>

        {/* Main content under header */}
        <div className="pt-16 pb-0 flex-1 overflow-y-auto px-4">
          <Routes>
            <Route path="/" element={<Navigate to="swap" replace />} />
            <Route path="refferals" element={<Referrals />} />

            {/* swap routers */}
            <Route path="swap" element={<Swap />} />
            {/* Delivery method routes with persistent layout */}
            <Route path="swap/delivery-method" element={<DeliveryLayout />} >
              <Route index element={<DeliveryMethod />} />
              <Route path="bank-transfer" element={<BankTransfer />} />
              <Route path="bank-transfer/payment-method" element={<BankTransferPaymentMethod />} />

              <Route path="mobile-money" element={<MobileMoney />} />
              <Route path="mobile-money/payment-method" element={<MobileMoneyPaymentMethod />} />
              <Route path="cash" element={<Cash />} />
              <Route path="cash/payment-method" element={<CashPaymentMethod />} />
              {/* <Route path="payment-method" element={<PaymentMethod />} /> */}
            </Route>



            <Route path="exchange-rates" element={<ExchangeRates />} />
            <Route path="transactions" element={<TransactionHistory />} />
            <Route path="transactions/download" element={<DownloadStatement />} />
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