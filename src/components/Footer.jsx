import React from 'react';
import { Phone, Mail, MapPin, Facebook } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { trackWhatsAppClick } from '@/lib/tracking';
import { useSettings } from '@/context/SettingsContext';

const Footer = () => {
  const { settings, loading, getWhatsAppLink } = useSettings();

  if (loading) return null; // Or a simple skeleton

  return (
    <footer className="bg-[#212429] text-white pt-10 pb-20 md:pt-12 md:pb-8">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-2 lg:grid-cols-[5fr_4fr_auto] gap-8 xl:gap-16 mb-8">
          <div className="md:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-3 mb-3">
              <img src="/logo.svg" alt="" className="h-12 w-auto object-contain rounded-lg" />
              <h3 className="font-poppins font-bold text-xl">Lahiru Enterprises</h3>
            </div>
            <p className="text-gray-300 leading-relaxed max-w-sm">
              Your trusted partner for high-quality murukku industry machinery and food processing equipment.
            </p>
            <div className="flex items-center gap-1 -ml-2.5 mt-2">
              {settings.social.facebook && (
                <a
                  href={settings.social.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-11 h-11 flex items-center justify-center text-white hover:text-[#FC8815] transition-colors"
                  aria-label="Visit us on Facebook"
                >
                  <Facebook className="w-6 h-6" />
                </a>
              )}
              <a
                href={getWhatsAppLink('Hello, I have a question about your services.')}
                onClick={() => trackWhatsAppClick({ sourcePage: 'footer', serviceName: 'General Inquiry' })}
                target="_blank"
                rel="noopener noreferrer"
                className="w-11 h-11 flex items-center justify-center text-white hover:text-[#FC8815] transition-colors"
                aria-label="Chat with us on WhatsApp"
              >
                <FaWhatsapp aria-hidden="true" className="w-6 h-6" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-poppins font-semibold text-lg md:h-12 md:flex md:items-center">Contact Info</h4>
            <div className="flex gap-3">
              <Phone aria-hidden="true" className="w-5 h-5 shrink-0 text-[#FC8815] mt-3" />
              <div className="flex flex-wrap gap-x-6">
                {[settings.contactPhone1, settings.contactPhone2].filter(Boolean).map((phone) => (
                  <a key={phone} href={`tel:${phone.replace(/\s+/g, '')}`} className="flex min-h-11 items-center hover:text-[#FC8815] transition-colors">{phone}</a>
                ))}
              </div>
            </div>
            <div className="flex gap-3">
              <Mail aria-hidden="true" className="w-5 h-5 shrink-0 text-[#FC8815] mt-3" />
              <a href={`mailto:${settings.contactEmail}`} className="flex min-h-11 items-center hover:text-[#FC8815] transition-colors">{settings.contactEmail}</a>
            </div>
            <div className="flex gap-3">
              <MapPin aria-hidden="true" className="w-5 h-5 shrink-0 text-[#FC8815] mt-3" />
              <p className="py-2.5">{settings.contactAddress}</p>
            </div>
          </div>

          <div>
            <h4 className="font-poppins font-semibold text-lg md:h-12 md:flex md:items-center">Business Hours</h4>
            <dl className="max-w-xs whitespace-nowrap">
              <div className="flex min-h-11 items-center justify-between gap-8">
                <dt className="text-gray-300">Mon - Sat</dt>
                <dd>8:30 AM - 5:00 PM</dd>
              </div>
              <div className="flex min-h-11 items-center justify-between gap-8">
                <dt className="text-gray-300">Sunday</dt>
                <dd>Closed</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="border-t border-white/15 pt-4 text-sm text-gray-300 flex flex-col lg:flex-row items-center justify-center lg:gap-4">
          <p>&copy; {new Date().getFullYear()} Lahiru Enterprises. All rights reserved.</p>
          <span aria-hidden="true" className="hidden lg:block h-4 w-px bg-white/25" />
          <p>
            Crafted &amp; Engineered by{' '}
            <a
              href="https://innovanexsolutions.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center font-medium text-white hover:text-[#FC8815] transition-colors"
            >
              Innovanex Solutions
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;