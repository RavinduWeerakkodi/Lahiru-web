import React from 'react';
import { motion } from 'framer-motion';
import { Home, Factory, Store, Globe } from 'lucide-react';

const Industries = () => {
  const industries = [
    {
      title: 'Small-Scale Home Industries',
      description: 'Empowering home-based entrepreneurs with compact, efficient, and easy-to-operate machinery.',
      icon: Home,
    },
    {
      title: 'Large Commercial Factories',
      description: 'High-capacity, automated production lines for established snack manufacturers.',
      icon: Factory,
    },
    {
      title: 'Hotels & Catering Services',
      description: 'Reliable equipment designed for high-volume kitchen operations and catering needs.',
      icon: Store,
    },
    {
      title: 'Export-Oriented Manufacturers',
      description: 'International standard machinery supporting businesses targeting global markets.',
      icon: Globe,
    }
  ];

  const fadeUp = {
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.6 }
  };

  return (
    <section id="industries" className="py-12 md:py-16 bg-[#4a0000] text-white">
      <div className="container mx-auto px-4">
        <motion.div {...fadeUp} className="mb-8 md:mb-10 lg:flex lg:items-end lg:justify-between lg:gap-16">
          <div className="shrink-0">
            <h2 className="font-poppins font-bold text-2xl md:text-4xl mb-4">
              Industries We <span className="text-red-400">Serve</span>
            </h2>
            <div className="w-24 h-1 bg-red-400"></div>
          </div>
          <p className="mt-4 lg:mt-0 text-gray-300 text-base md:text-lg max-w-xl">
            Providing specialized machinery solutions across multiple food processing sectors
          </p>
        </motion.div>

        <motion.ul {...fadeUp} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6 sm:gap-y-10">
          {industries.map((industry) => (
            <li key={industry.title} className="border-t border-white/30 pt-5 grid grid-cols-[auto_1fr] content-start gap-x-4 sm:block">
              <industry.icon aria-hidden="true" strokeWidth={1.5} className="row-span-2 w-8 h-8 text-red-400 sm:mb-4" />
              <h3 className="font-poppins font-bold text-lg mb-2 lg:min-h-[3.5rem]">{industry.title}</h3>
              <p className="text-gray-300">{industry.description}</p>
            </li>
          ))}
        </motion.ul>

        <motion.div {...fadeUp} className="mt-10 md:mt-12 bg-white/10 rounded-2xl p-5 md:p-8 grid lg:grid-cols-[1fr_2fr] gap-3 lg:gap-12">
          <h3 className="font-poppins font-bold text-xl md:text-2xl">Serving All of Sri Lanka</h3>
          <p className="text-gray-300 leading-relaxed">
            Based in Pethiyagoda, we serve clients island-wide. Whether you are operating in <strong className="text-white">Colombo, Kandy, Gampaha, Kurunegala, or Galle</strong>, our delivery and installation teams are equipped to reach you. As the leading provider of <strong className="text-white">murukku machines in Sri Lanka</strong>, we are committed to driving the success of food manufacturers in every province, from the Northern peninsula to the Southern coast.
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default Industries;
