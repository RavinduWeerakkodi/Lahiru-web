import React from 'react';
import { trackWhatsAppClick } from '@/lib/tracking';
import { FaWhatsapp } from 'react-icons/fa';
import { motion } from 'framer-motion';
import { useSettings } from '@/context/SettingsContext';

const WhatsAppButton = () => {
  const { getWhatsAppLink } = useSettings();

  const handleWhatsApp = () => {
    trackWhatsAppClick({ sourcePage: 'floating_button', serviceName: 'General Inquiry' });
    window.open(getWhatsAppLink("Hello, I have a question about your services."), '_blank');
  };

  return (
    <motion.button
      onClick={handleWhatsApp}
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      className="fixed bottom-4 right-4 md:bottom-6 md:right-6 z-50 bg-green-700 hover:bg-green-800 text-white rounded-full p-3 md:p-4 shadow-2xl transition-colors"
      aria-label="Contact us on WhatsApp"
    >
      <FaWhatsapp aria-hidden="true" className="w-8 h-8" />
    </motion.button>
  );
};

export default WhatsAppButton;