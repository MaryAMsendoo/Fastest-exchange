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
import Notifications from "../pages/Notifications";
import DownloadStatement from "../pages/DownloadStatement";
import BankTransfer from "../pages/BankTransfer"
import DeliveryLayout from "../pages/DeliveryLayout";
import DeliveryMethod from "../pages/DeliveryMethod";
import MobileMoney from "../pages/MobileMoney";
import Cash from "../pages/Cash";
import PaymentMethodLayout from "../pages/PaymentMethodLayout";
import Referrals from "../pages/Refferals";
import AccountSetting from "../pages/AccountSetting";
import KycRequirementModal from "../Components/organisms/KycRequirementModal";
import CreatePinPage from "../pages/CreatePin";
import CryptoPaymentMethod from "../pages/CryptoPaymentMethod";
import CryptoBankTransfer from "../pages/CryptoBankTransfer";

const DashboardRouting = () => {
  return (
    <div className="flex">
      {/* Sidebar fixed on the left */}
      <KycRequirementModal />
      <aside>
        <div className="fixed top-0 left-0 h-screen z-20">
          <Sidebar />
        </div>
      </aside>

      {/* Content area shifted right by sidebar width (320px) */}
      <div className="flex flex-col md:px-[1px] md:pt-2 px-[1%] flex-1 min-h-screen md:ml-[80px] lg:ml-[300px] mb-16">
        {/* Header fixed on top */}
        <div className="fixed top-0 md:left-[80px] lg:left-[320px] right-0 z-10">
          <Header />
        </div>

        {/* Main content under header */}
        <div className="md:mt-20 mt-24 pb-0 flex-1 overflow-y-auto px-4">
          <Routes>
            <Route path="/" element={<Navigate to="swap" replace />} />
            <Route path="referrals" element={<Referrals />} />
            <Route path="settings" element={<SettingsRoutes />} />


            {/* swap routers */}
            <Route path="swap" element={<Swap />} />

            {/* Delivery method routes - ONLY delivery selection pages */}
            <Route path="swap/delivery-method" element={<DeliveryLayout />}>
              <Route index element={<DeliveryMethod />} />
              <Route path="bank-transfer" element={<BankTransfer />} />
              <Route path="mobile-money" element={<MobileMoney />} />
              <Route path="cash" element={<Cash />} />
              <Route path="bep20" element={<CryptoBankTransfer />} />
              <Route path="erc20" element={<CryptoBankTransfer />} />
              <Route path="trc20" element={<CryptoBankTransfer />} />

            </Route>

            {/* Single payment method route - handles all payment methods */}
            <Route path="swap/payment-method" element={<PaymentMethodLayout />} />
            <Route path="swap/crypto-payment" element={<CryptoPaymentMethod />} />

            <Route path="exchange-rates" element={<ExchangeRates />} />
            <Route path="transactions" element={<TransactionHistory />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="transactions/download" element={<DownloadStatement />} />
            <Route path="settings/*" element={<SettingsRoutes />} />
            <Route path="create-pin" element={<CreatePinPage />} />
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