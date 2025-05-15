/** @format */
import React from "react";

const Footer = () => {
  return (
    <footer className="bg-white py-4 border-t pl-80">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center">
          <p className="text-sm text-gray-600">
            Fastest is powered by Gandaria Ventures Ltd.
          </p>
          <div className="flex space-x-4">
            <span className="text-sm text-gray-600">Payment Policy</span>
            <span className="text-sm text-gray-600">Terms of Use</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
