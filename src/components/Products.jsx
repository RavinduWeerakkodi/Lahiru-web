import { trackWhatsAppClick } from '@/lib/tracking';
import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';

const Products = () => {
  const products = [
    {
      name: 'Murukku Making Machine (8 Mold)',
      description: 'Automated murukku extruder with adjustable speed control and interchangeable molds for various shapes and sizes.',
      features: ['Stainless steel construction', 'Variable speed control', 'Easy to clean', 'Multiple mold options']
    },
    {
      name: 'Murukku Mixing Machine',
      description: 'Heavy-duty dough mixer designed specifically for murukku dough preparation with consistent mixing results.',
      features: ['High capacity', 'Uniform mixing', 'Durable motor', 'Easy operation'],
    },
    {
      name: 'Deep Fryer with Unloader',
      description: 'Industrial-grade deep fryer in mild steel (MS) or stainless steel (SS), with temperature control and efficient oil circulation for perfect frying every time.',
      features: ['Temperature control', 'Oil filtration system', 'Energy efficient', 'Safety features'],
      images: [
        { src: '/about-machine.webp', alt: 'Deep fryer with unloader frying murukku' },
        { src: '/hero-machine.jpeg', alt: 'Deep fryer with unloader, basket raised under the hood' }
      ]
    },
    {
      name: 'Strainers & Molds',
      description: 'Premium quality strainers and custom molds for creating various murukku shapes and designs.',
      features: ['Food-grade materials', 'Custom designs', 'Long-lasting', 'Easy maintenance'],
    },
    {
      name: 'Dodol & Musket Making Machine',
      description: 'Specialized equipment for producing traditional dodol and musket with consistent quality and texture.',
      features: ['Automated cooking', 'Precise temperature', 'Consistent output', 'Stainless steel'],
    },
    {
      name: 'Steamer Machine',
      description: 'High-capacity steaming equipment for various food processing applications with efficient heat distribution.',
      features: ['Large capacity', 'Even steaming', 'Energy efficient', 'Safety controls'],
    }
  ];

  const handleInquiry = (productName) => {
    const phoneNumber = '94772227556';
    const message = `Hello, I am interested in the ${productName}. Could you please provide pricing information?`;
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;

    trackWhatsAppClick({ sourcePage: 'products_section', serviceName: productName });
    window.open(whatsappUrl, '_blank');
  };

  const renderFeatures = (features, className) => (
    <ul className={`grid gap-x-3 gap-y-2 text-sm text-gray-900 ${className}`}>
      {features.map((feature) => (
        <li key={feature} className="flex gap-2">
          <Check aria-hidden="true" className="w-4 h-4 mt-0.5 shrink-0 text-[#8B0000]" />
          {feature}
        </li>
      ))}
    </ul>
  );

  const fadeUp = {
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.6 }
  };

  return (
    <section id="products" className="py-12 md:py-16 lg:py-12 bg-white">
      <div className="container mx-auto px-4">
        <motion.div {...fadeUp} className="mb-8 lg:flex lg:items-end lg:justify-between lg:gap-16">
          <div className="shrink-0">
            <h2 className="font-poppins font-bold text-2xl md:text-4xl text-gray-900 mb-4">
              Our <span className="text-[#8B0000]">Products & Services</span>
            </h2>
            <div className="w-24 h-1 bg-[#8B0000]"></div>
          </div>
          <p className="mt-4 lg:mt-0 text-gray-600 text-base md:text-lg max-w-xl">
            Comprehensive range of food processing machinery designed for efficiency, durability, and superior performance
          </p>
        </motion.div>

        <div className="grid gap-6">
          {products.filter((product) => product.images).map((product) => (
            <motion.div
              key={product.name}
              {...fadeUp}
              className="group bg-gray-50 rounded-2xl overflow-hidden grid lg:grid-cols-[3fr_2fr]"
            >
              <div className="grid grid-cols-2 gap-1">
                {product.images.map((image) => (
                  <div key={image.src} className="overflow-hidden">
                    <img
                      src={image.src}
                      alt={image.alt}
                      loading="lazy"
                      className="w-full aspect-square object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
                    />
                  </div>
                ))}
              </div>

              <div className="p-5 md:p-8 flex flex-col justify-center">
                <h3 className="font-poppins font-bold text-xl md:text-2xl text-gray-900 mb-2">{product.name}</h3>
                <p className="text-gray-600 mb-5">{product.description}</p>
                {renderFeatures(product.features, 'grid-cols-2 mb-6')}
                <Button
                  onClick={() => handleInquiry(product.name)}
                  aria-label={`Request Quote for ${product.name} on WhatsApp`}
                  className="w-full sm:w-auto sm:self-start bg-[#8B0000] hover:bg-[#660000] text-white"
                >
                  Request Quote
                </Button>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div {...fadeUp} className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-x-6 gap-y-8 mt-10">
          {products.filter((product) => !product.images).map((product) => (
            <div key={product.name} className="flex flex-col border-t-2 border-gray-900 pt-4">
              <h3 className="font-poppins font-bold text-lg text-gray-900 mb-2 xl:min-h-[3.5rem]">{product.name}</h3>
              <p className="text-gray-600 mb-4">{product.description}</p>
              {renderFeatures(product.features, 'grid-cols-2 xl:grid-cols-1')}
              <button
                type="button"
                onClick={() => handleInquiry(product.name)}
                aria-label={`Request Quote for ${product.name} on WhatsApp`}
                className="group mt-auto pt-2 min-h-[52px] self-start inline-flex items-center gap-2 font-semibold text-[#8B0000] hover:text-[#660000]"
              >
                Request Quote
                <ArrowRight aria-hidden="true" className="w-4 h-4 motion-safe:transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          ))}
        </motion.div>

        <motion.div {...fadeUp} className="mt-10 bg-gray-50 rounded-2xl p-5 md:px-8 md:py-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h3 className="font-poppins font-bold text-lg md:text-xl text-gray-900 mb-1">Need a custom machine?</h3>
            <p className="text-gray-600">We also manufacture any type of machine related to the murukku industry to suit your specific needs.</p>
          </div>
          <Button
            variant="outline"
            onClick={() => handleInquiry('Custom Machine')}
            aria-label="Request Quote for a custom machine on WhatsApp"
            className="shrink-0 bg-white border-[#8B0000] text-[#8B0000] hover:bg-[#8B0000] hover:text-white"
          >
            Request Quote
          </Button>
        </motion.div>
      </div>
    </section>
  );
};

export default Products;
