/** @format */
import React, { useState } from "react";
import PropTypes from "prop-types";
import SideNavbar from "../common/SideNavbar";
import Header from "../organisms/Header";
import Footer from "../organisms/Footer";

const DashboardLayout = ({ children }) => {
  return (
    <div className="w-screen h-screen flex overflow-hidden bg-gray-50">
      {/* Sidebar - fixed */}
      <div className="w-16 h-full fixed top-0 left-0 z-40">
        <SideNavbar />
      </div>

      {/* Main Layout (Header + Content + Footer) */}
      <div className="ml-16 flex flex-col w-[calc(100vw-4rem)] h-full">
        {/* Header */}
        <div className="h-auto flex-shrink-0">
          <Header />
        </div>

        {/* Main Content Area (no scroll) */}
        <div className="flex-1 overflow-hidden px-6 py-4">
          {children}
        </div>

        {/* Footer */}
        <div className="h-auto flex-shrink-0">
          <Footer />
        </div>
      </div>
    </div>
  );
};

DashboardLayout.propTypes = {
  children: PropTypes.node.isRequired,
};

export default DashboardLayout;

