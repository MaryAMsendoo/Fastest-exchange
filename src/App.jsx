import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import RouteComponent from './RouteComponent';


export default function App() {
  return (
    <div>
      <BrowserRouter>
        <Routes>
          <Route path='/*' element={<RouteComponent />} />
        </Routes>
      </BrowserRouter>
    </div>
  )
}
