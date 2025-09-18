/** @format */

import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import DashboardRouting from "./routing/DashboardRouting";
import AuthRoutes from "./Components/auth/AuthRoutes";
import { UserProvider } from "./Components/auth/UserContext";
import { DeliveryProvider } from "./Components/auth/DeliveryContext";
import { SwapProvider } from "./Components/context/SwapContext";

// Toast import 
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import AppInitializer from "./Components/utils/AppInitializer";

export default function App() {
  return (
    <div>

      {/* Global toast container for notifications */}
      <ToastContainer position="top-right" autoClose={3000} />
      <SwapProvider>
        <UserProvider>
          <AppInitializer>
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
          </AppInitializer>
        </UserProvider>
      </SwapProvider>

    </div>
  );
}
