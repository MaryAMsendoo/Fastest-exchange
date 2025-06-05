/** @format *//** @format */
import React from "react";

const Footer = () => {
  return (
    <footer className="bg-white text-[.7rem] text-gray-500 py-4 border-gray-200 border-t md:pl-10">
      <div className="container mx-auto px-4">
        <div className="flex gap-8 md:justify-between items-center">
          <p>
            Fastest is powered by Gandaria Ventures Ltd.
          </p>
          <div className="flex space-x-4">
            <span>Payment Policy</span>
            <span>Terms of Use</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
