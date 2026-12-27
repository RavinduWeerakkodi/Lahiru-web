
import React from 'react';
import { motion } from 'framer-motion';
import { Phone, Mail, MapPin, Facebook } from 'lucide-react'; // Removed Send, Button, useToast, emailjs imports
import { useSettings } from '@/context/SettingsContext';

const Contact = () => {
  const { settings, loading: settingsLoading } = useSettings();

  if (settingsLoading) return null;

  const contactInfo = [
    {
      icon: Phone,
      title: 'Phone Numbers',
      details: [settings.contactPhone1, settings.contactPhone2].filter(Boolean),
      isPhone: true
    },
    {
      icon: Mail,
      title: 'Email Address',
      details: [settings.contactEmail],
      action: 'Send email',
      href: `mailto:${settings.contactEmail}`
    },
    {
      icon: MapPin,
      title: 'Our Location',
      details: [settings.contactAddress],
      action: 'Get directions',
      href: settings.contactMapLink
    },
    {
      icon: Facebook,
      title: 'Facebook Page',
      details: ['Lahiru Enterprises'],
      action: 'Visit our page',
      href: settings.social.facebook
    }
  ];

  const fadeUp = {
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.6 }
  };

  return (
    <section id="contact" className="py-12 md:py-16 bg-gray-100">
      <div className="container mx-auto px-4 grid lg:grid-cols-[1fr_2fr] gap-8 lg:gap-16">
        <motion.div {...fadeUp}>
          <h2 className="font-poppins font-bold text-2xl md:text-4xl text-gray-900 mb-4">
            Get In <span className="text-[#8B0000]">Touch</span>
          </h2>
          <div className="w-24 h-1 bg-[#8B0000] mb-4"></div>
          <p className="text-gray-600 text-base md:text-lg">
            Have questions? We'd love to hear from you.
          </p>
        </motion.div>

        <motion.div {...fadeUp} className="grid sm:grid-cols-2 gap-x-8 gap-y-6">
          {contactInfo.map((info) => (
            <div key={info.title} className="border-t border-gray-300 pt-5 flex gap-4">
              <info.icon aria-hidden="true" strokeWidth={1.5} className="w-7 h-7 shrink-0 text-[#8B0000]" />
              <div className="min-w-0">
                <h3 className="text-gray-600 mb-1">{info.title}</h3>
                {info.details.map((detail) => info.isPhone ? (
                  <a
                    key={detail}
                    href={`tel:${detail.replace(/\s+/g, '')}`}
                    className="flex items-center min-h-[44px] text-lg font-semibold text-[#8B0000] hover:underline"
                  >
                    {detail}
                  </a>
                ) : (
                  <p key={detail} className="text-lg lg:text-base xl:text-lg font-semibold text-gray-900 break-words">{detail}</p>
                ))}
                {info.href && (
                  <a
                    href={info.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center min-h-[44px] text-[#8B0000] font-semibold hover:underline"
                  >
                    {info.action} →
                  </a>
                )}
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default Contact;
