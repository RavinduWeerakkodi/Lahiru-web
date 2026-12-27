import React from 'react';
import { trackWhatsAppClick } from '@/lib/tracking';
import { motion } from 'framer-motion';
import { Phone } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { Button } from '@/components/ui/button';
import { useSettings } from '@/context/SettingsContext';
const Hero = () => {
  const { settings, getWhatsAppLink } = useSettings();

  const handleCall = () => {
    window.location.href = `tel:${settings.contactPhone1.replace(/\s+/g, '')}`;
  };
  const handleWhatsApp = () => {
    trackWhatsAppClick({ sourcePage: 'hero_section', serviceName: 'Hero CTA' });
    window.open(getWhatsAppLink("Hello! I'm interested in getting a quote."), '_blank');
  };
  return <section id="hero" className="relative min-h-screen flex items-center justify-center overflow-hidden pt-24 pb-10 md:pt-20 md:pb-0">
    <div className="absolute inset-0 bg-gradient-to-br from-[#8B0000] via-[#660000] to-[#2d0000]"></div>

    <div className="absolute inset-0 opacity-10">
      <div className="absolute top-20 left-10 w-72 h-72 bg-white rounded-full blur-3xl"></div>
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-white rounded-full blur-3xl"></div>
    </div>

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
        }} className="text-white">
          <motion.h1 initial={{
            opacity: 0,
            y: 20
          }} animate={{
            opacity: 1,
            y: 0
          }} transition={{
            delay: 0.2
          }} className="font-poppins font-bold text-3xl md:text-5xl leading-tight mb-4 md:mb-6">
            Premium Murukku Making Machines in Sri Lanka
          </motion.h1>

          <motion.p initial={{
            opacity: 0,
            y: 20
          }} animate={{
            opacity: 1,
            y: 0
          }} transition={{
            delay: 0.4
          }} className="text-base md:text-xl mb-3 md:mb-4 text-white/90">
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
          }} className="text-base mb-6 md:mb-8 text-white/80">
            Trusted by 300+ food manufacturers across Sri Lanka for over 15 years.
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
            <Button onClick={handleCall} size="lg" className="bg-white text-[#8B0000] hover:bg-gray-100 font-semibold px-6 md:px-8 py-6 text-base">
              <Phone className="mr-2 h-5 w-5" />
              Call Now
            </Button>

            <Button onClick={handleWhatsApp} size="lg" className="bg-[#25D366] hover:bg-[#20BD5A] text-white font-semibold px-6 md:px-8 py-6 text-base">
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
          }} className="mt-8 flex items-center gap-3 sm:gap-6 text-white/80">
            <div>
              <p className="text-sm">Call us:</p>
              <p className="font-semibold text-white whitespace-nowrap">{settings.contactPhone1}</p>
            </div>
            <div className="h-8 w-px bg-white/30"></div>
            <div>
              <p className="text-sm">Available:</p>
              <p className="font-semibold text-white">Mon - Sat, 8:30AM - 5PM</p>
            </div>
          </motion.div>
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
        }} className="relative w-full lg:max-w-xl lg:ml-auto">
          <div className="relative rounded-2xl overflow-hidden shadow-2xl">
            <img src="/hero-machine.jpeg" alt="Stainless steel deep fryer with unloader by Lahiru Enterprises" className="w-full h-auto" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
          </div>

          <div className="absolute -bottom-8 -left-14 bg-white rounded-2xl shadow-xl px-6 py-4 hidden xl:block">
            <p className="text-3xl leading-none font-bold text-[#8B0000]">15+</p>
            <p className="mt-1 text-base text-gray-600 font-medium">Years Experience</p>
          </div>
        </motion.div>
      </div>
    </div>
  </section>;
};
export default Hero;