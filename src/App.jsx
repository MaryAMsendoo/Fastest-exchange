/** @format */

import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import DashboardRouting from "./routing/DashboardRouting";
import AuthRoutes from "./Components/auth/AuthRoutes";
import { DeliveryProvider } from "./Components/auth/DeliveryContext";

// Toast import 
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import AppInitializer from "./Components/utils/AppInitializer";
import { ToastProvider } from "./context/ToastContext";
import ScrollToTop from "./Components/atoms/ScrollToTop";
import UnauthorizedListener from "./Components/utils/UnauthorizedListener";

// App.jsx assumes global providers are applied in main.jsx
export default function App() {
  return (
    <div>
      <ToastProvider>
        <ToastContainer position="top-right" autoClose={3000} />
        <AppInitializer>
          <DeliveryProvider>
            <BrowserRouter>
              <ScrollToTop />
              <UnauthorizedListener />
              <Routes>
                <Route path="/*" element={<AuthRoutes />} />
                <Route path="/dashboard/*" element={<DashboardRouting />} />
              </Routes>
            </BrowserRouter>
          </DeliveryProvider>
        </AppInitializer>
      </ToastProvider>
    </div>
  );
}
