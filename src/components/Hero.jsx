import React from 'react';
import { trackWhatsAppClick } from '@/lib/tracking';
import { motion } from 'framer-motion';
import { Phone } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { Button } from '@/components/ui/button';
import { useSettings } from '@/context/SettingsContext';
// Same figures as the About section; change both together
const trustStats = [
  { label: 'Years Experience', value: '15+' },
  { label: 'Machines Sold', value: '500+' },
  { label: 'Customers', value: '300+' }
];

const Hero = () => {
  const { settings, getWhatsAppLink } = useSettings();

  const handleCall = () => {
    window.location.href = `tel:${settings.contactPhone1.replace(/\s+/g, '')}`;
  };
  const handleWhatsApp = () => {
    trackWhatsAppClick({ sourcePage: 'hero_section', serviceName: 'Hero CTA' });
    window.open(getWhatsAppLink("Hello! I'm interested in getting a quote."), '_blank');
  };
  return <section id="hero" className="relative min-h-screen flex items-center justify-center overflow-hidden bg-white pt-24 pb-10 md:pt-24 md:pb-12">
    <div className="container mx-auto px-4 relative z-10">
      <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-center">
        <motion.div initial={{
          opacity: 0,
          x: -50
        }} animate={{
          opacity: 1,
          x: 0
        }} transition={{
          duration: 0.8
        }} >
          <motion.h1 initial={{
            opacity: 0,
            y: 20
          }} animate={{
            opacity: 1,
            y: 0
          }} transition={{
            delay: 0.2
          }} className="font-poppins font-bold text-3xl md:text-5xl leading-tight text-gray-900 mb-4 md:mb-6">
            Premium <span className="text-[#8B0000]">Murukku Making Machines</span> in Sri Lanka
          </motion.h1>

          <motion.p initial={{
            opacity: 0,
            y: 20
          }} animate={{
            opacity: 1,
            y: 0
          }} transition={{
            delay: 0.4
          }} className="text-base md:text-xl mb-3 md:mb-4 text-gray-700">
            Advanced food processing machinery engineered for efficiency, durability, and superior snack production.
          </motion.p>

          <motion.p initial={{
            opacity: 0,
            y: 20
          }} animate={{
            opacity: 1,
            y: 0
          }} transition={{
            delay: 0.6
          }} className="text-base mb-6 md:mb-8 text-gray-600">
            Trusted by food manufacturers across Sri Lanka.
          </motion.p>

          <motion.div initial={{
            opacity: 0,
            y: 20
          }} animate={{
            opacity: 1,
            y: 0
          }} transition={{
            delay: 0.8
          }} className="flex flex-wrap gap-3 md:gap-4">
            <Button onClick={handleCall} size="lg" className="bg-[#8B0000] hover:bg-[#660000] text-white font-semibold px-6 md:px-8 py-6 text-base">
              <Phone className="mr-2 h-5 w-5" />
              Call Now
            </Button>

            <Button onClick={handleWhatsApp} size="lg" className="bg-green-700 hover:bg-green-800 text-white font-semibold px-6 md:px-8 py-6 text-base">
              <FaWhatsapp aria-hidden="true" className="mr-2 h-5 w-5" />
              WhatsApp Us
            </Button>
          </motion.div>

          <motion.div initial={{
            opacity: 0
          }} animate={{
            opacity: 1
          }} transition={{
            delay: 1
          }} className="mt-8 flex items-center gap-3 sm:gap-6 text-gray-600">
            <div>
              <p className="text-sm">Call us:</p>
              <p className="font-semibold text-gray-900 whitespace-nowrap">{settings.contactPhone1}</p>
            </div>
            <div className="h-8 w-px bg-gray-300"></div>
            <div>
              <p className="text-sm">Available:</p>
              <p className="font-semibold text-gray-900">Mon - Sat, 8:30AM - 5PM</p>
            </div>
          </motion.div>

          <motion.dl initial={{
            opacity: 0
          }} animate={{
            opacity: 1
          }} transition={{
            delay: 1.2
          }} className="mt-6 pt-6 max-w-lg border-t border-gray-200 grid grid-cols-3 gap-4">
            {trustStats.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse justify-end">
                <dt className="text-sm text-gray-600">{stat.label}</dt>
                <dd className="font-poppins font-bold text-2xl text-gray-900">{stat.value}</dd>
              </div>
            ))}
          </motion.dl>
        </motion.div>

        <motion.div initial={{
          opacity: 0,
          x: 50
        }} animate={{
          opacity: 1,
          x: 0
        }} transition={{
          duration: 0.8,
          delay: 0.3
        }} className="w-full lg:max-w-lg lg:ml-auto">
          <div className="rounded-2xl overflow-hidden border border-gray-200">
            <img src="/fryer-frying-murukku.webp" alt="Stainless steel deep fryer with unloader, frying murukku, by Lahiru Enterprises" width="1264" height="1264" className="w-full h-auto" />
          </div>
        </motion.div>
      </div>
    </div>
  </section>;
};
export default Hero;