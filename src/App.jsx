/** @format */

import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import DashboardRouting from "./routing/DashboardRouting";
import AuthRoutes from "./Components/auth/AuthRoutes";
import { UserProvider } from "./Components/auth/UserContext";
import { DeliveryProvider } from "./Components/auth/DeliveryContext";

export default function App() {
  return (
    <div>
      <UserProvider>
        
        <DeliveryProvider>
           <BrowserRouter>
            <Routes>
              {/* Main catch-all route */}
              <Route path="/*" element={<AuthRoutes />} />

              {/* Separate dashboard route */}
              <Route path="/dashboard/*" element={<DashboardRouting />} />
            </Routes>
          </BrowserRouter>
        </DeliveryProvider>
      </UserProvider>
    </div>
  );
}
