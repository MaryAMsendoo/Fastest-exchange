/** @format */

import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import RouteComponent from "./RouteComponent";
import DashboardRouting from "./routing/DashboardRouting";

export default function App() {
  return (
    <div>
      <BrowserRouter>
        <Routes>
          {/* Main catch-all route */}
          <Route path="/*" element={<RouteComponent />} />

          {/* Separate dashboard route */}
          <Route path="/dashboard/*" element={<DashboardRouting />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}
