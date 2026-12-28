import React from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

const About = () => {
  const capabilities = [
    'Semi-automatic and fully automatic machines for murukku, mixture, and sev in different shapes and sizes',
    'Custom oil fryers, dough mixers, and packaging support equipment',
    'Food-grade stainless steel for hygiene, durability, and compliance with safety standards, with fryers also available in mild steel'
  ];

  const stats = [
    { label: 'Years of Excellence', value: '15+' },
    { label: 'Happy Clients', value: '300+' },
    { label: 'Machines Delivered', value: '500+' },
    { label: 'Customer Satisfaction', value: '100%' }
  ];

  const fadeUp = {
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.6 }
  };

  return (
    <section id="about" className="py-12 md:py-16 lg:py-10 bg-gray-100">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-[4fr_5fr] gap-8 lg:gap-16 items-center">
          <motion.div {...fadeUp}>
            <h2 className="font-poppins font-bold text-2xl md:text-4xl text-gray-900 mb-4">
              About <span className="text-[#8B0000]">Lahiru Enterprises</span>
            </h2>
            <div className="w-24 h-1 bg-[#8B0000] mb-6"></div>

            <p className="text-gray-700 text-base md:text-lg leading-relaxed">
              For over 15 years, we have built murukku making machines and other food processing machinery in Sri Lanka. From our Pethiyagoda facility, we help local entrepreneurs increase productivity and grow from home-based operations to industrial production, while keeping the authentic taste of traditional snacks.
            </p>

            <ul className="mt-6 border-t border-gray-200 divide-y divide-gray-200">
              {capabilities.map((capability) => (
                <li key={capability} className="flex gap-3 py-3 text-base text-gray-900">
                  <Check aria-hidden="true" className="w-5 h-5 mt-0.5 shrink-0 text-[#8B0000]" />
                  {capability}
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div {...fadeUp} className="lg:order-first">
            <img
              src="/hero-machine.jpeg"
              alt="Deep fryer with unloader by Lahiru Enterprises, basket raised under the hood"
              width="1280"
              height="1094"
              className="rounded-2xl w-full h-auto"
            />
          </motion.div>
        </div>

        <motion.dl {...fadeUp} className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-6 mt-8">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse justify-end border-l-2 border-[#8B0000] pl-4">
              <dt className="text-gray-600 text-sm md:text-base">{stat.label}</dt>
              <dd className="font-poppins font-bold text-2xl md:text-3xl text-gray-900">{stat.value}</dd>
            </div>
          ))}
        </motion.dl>
      </div>
    </section>
  );
};

export default About;
