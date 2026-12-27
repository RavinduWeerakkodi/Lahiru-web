import React from 'react';
import { motion } from 'framer-motion';
import { Shield, Wrench, Award, MapPin, Headphones as HeadphonesIcon } from 'lucide-react';

const WhyChooseUs = () => {
  const reasons = [
    {
      icon: Award,
      title: 'Proven Expertise',
      description: 'Over 15 years of specialized experience in the local engineering sector, delivering high-performance machinery.'
    },
    {
      icon: Wrench,
      title: 'Custom Engineering',
      description: 'Tailor-made solutions to fit your specific factory layout and production capacity requirements.'
    },
    {
      icon: Shield,
      title: 'Superior Quality',
      description: 'Heavy-duty construction using high-grade materials for long-term reliability and food safety compliance.'
    },
    {
      icon: HeadphonesIcon,
      title: 'After-Sales Assurance',
      description: 'Reliable maintenance, spare parts availability, and dedicated technical support for all our machines.'
    },
    {
      icon: MapPin,
      title: 'Local Manufacturing',
      description: 'Proudly made in Sri Lanka, ensuring quick service, easy communication, and deep understanding of local needs.'
    }
  ];

  const fadeUp = {
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.6 }
  };

  return (
    <section className="py-12 md:py-16 bg-white">
      <div className="container mx-auto px-4 grid lg:grid-cols-[1fr_2fr] gap-8 lg:gap-16">
        <motion.div {...fadeUp}>
          <h2 className="font-poppins font-bold text-2xl md:text-4xl text-gray-900 mb-4">
            Why Choose <span className="text-[#8B0000]">Lahiru Enterprises</span>
          </h2>
          <div className="w-24 h-1 bg-[#8B0000] mb-4"></div>
          <p className="text-gray-600 text-base md:text-lg max-w-xl">
            We're committed to delivering excellence in every aspect of our business
          </p>
        </motion.div>

        <motion.ul {...fadeUp} className="border-y border-gray-300 divide-y divide-gray-300">
          {reasons.map((reason) => (
            <li key={reason.title} className="grid grid-cols-[auto_1fr] md:grid-cols-[auto_2fr_3fr] gap-x-4 md:gap-x-6 gap-y-1 py-5">
              <reason.icon aria-hidden="true" strokeWidth={1.5} className="row-span-2 md:row-span-1 w-7 h-7 text-[#8B0000]" />
              <h3 className="font-poppins font-bold text-lg text-gray-900">{reason.title}</h3>
              <p className="text-gray-600">{reason.description}</p>
            </li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
};

export default WhyChooseUs;
