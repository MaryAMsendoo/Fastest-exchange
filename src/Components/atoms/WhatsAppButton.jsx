import React from 'react';
import { FaWhatsapp } from 'react-icons/fa'; // Using react-icons for simplicity

export default function WhatsAppButton({ link }) {
  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-4 right-4 z-50 cursor-pointer bg-green-500 hover:bg-green-600 text-white md:p-2 p-0.5 rounded-full shadow-lg flex items-center justify-center transition-transform transform hover:scale-110"
    >
      <FaWhatsapp size={26} />
    </a>
  );
}