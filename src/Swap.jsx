/** @format */
import React, { useState } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import Footer from "./Footer";
import SwapBox from "./SwapBox";

const Swap = () => {
  const [currentRoute, setCurrentRoute] = useState("/swap");

  const renderContent = () => {
    switch (currentRoute) {
      case "/swap":
        return (
          <div className="p-6">
            <h1 className="text-2xl font-bold">Swap</h1>
          </div>
        );
      case "/exchange-rates":
        return (
          <div className="p-6">
            <h1 className="text-2xl font-bold">Exchange Rates</h1>
          </div>
        );
      case "/transactions":
        return (
          <div className="p-6">
            <h1 className="text-2xl font-bold">Transactions</h1>
          </div>
        );
      case "/settings":
        return (
          <div className="p-6">
            <h1 className="text-2xl font-bold">Settings</h1>
          </div>
        );
      case "/logout":
        return (
          <div className="p-6">
            <h1 className="text-2xl font-bold">Logout</h1>
          </div>
        );
      default:
        return (
          <div className="p-6">
            <h1 className="text-2xl font-bold">Swap</h1>
          </div>
        );
    }
  };

  return (
    <div className="flex">
      <Sidebar onNavigate={setCurrentRoute} />
      <div className="flex flex-col flex-1 min-h-screen">
        <Header />
        <main className="flex-1 pt-16">{<SwapBox/>}</main>
        <Footer />
      </div>
    </div>
  );
};

export default Swap;
