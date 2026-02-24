import React from 'react';
import { FaWhatsapp } from 'react-icons/fa';

export default function WhatsAppButton({ link }) {
  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Join our WhatsApp group"
      className="
        fixed bottom-5 right-5 
        z-50 
        bg-green-500 hover:bg-green-600 
        text-white 
        p-4 md:p-3 
        rounded-full 
        shadow-lg 
        flex items-center justify-center 
        transition-transform 
        hover:scale-110
        whatsapp-pulse
      "
    >
      <FaWhatsapp size={32} className="md:w-6 md:h-6 w-8 h-8" />
    </a>
  );
}