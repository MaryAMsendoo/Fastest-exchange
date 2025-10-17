/** @format *//** @format */
import React from "react";

const Footer = () => {
  return (
    <footer className="fixed bg-white w-full bottom-0 text-[.8rem] text-gray-500 pb-2 pt-2 mt-10 md:pl-[26%] left-0 right-0 z-10">
      <div className="container mx-auto px-4">
        <div className="flex md:gap-8 gap-2 md:justify-between">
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