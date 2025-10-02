/** @format */

import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import DashboardRouting from "./routing/DashboardRouting";
import AuthRoutes from "./Components/auth/AuthRoutes";
import { UserProvider } from "./Components/auth/UserContext";
import { DeliveryProvider } from "./Components/auth/DeliveryContext";
import { SwapProvider } from "./context/SwapContext";

// Toast import 
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import AppInitializer from "./Components/utils/AppInitializer";

// App.js - Single provider at the root
export default function App() {
  return (
    <div>
      <ToastContainer position="top-right" autoClose={3000} />
      <SwapProvider> {/* ✅ Only one provider at root */}
        <UserProvider>
          <AppInitializer>
            <DeliveryProvider>
              <BrowserRouter>
                <Routes>
                  <Route path="/*" element={<AuthRoutes />} />
                  <Route path="/dashboard/*" element={<DashboardRouting />} />
                </Routes>
              </BrowserRouter>
            </DeliveryProvider>
          </AppInitializer>
        </UserProvider>
      </SwapProvider>
    </div>
  );
}
