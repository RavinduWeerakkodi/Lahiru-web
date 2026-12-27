import React from 'react';
import { motion } from 'framer-motion';
import { Home, Factory, Store, Globe } from 'lucide-react';

const Industries = () => {
  const industries = [
    {
      title: 'Small-Scale Home Industries',
      description: 'Empowering home-based entrepreneurs with compact, efficient, and easy-to-operate machinery.',
      icon: Home,
      color: 'from-orange-500 to-red-600'
    },
    {
      title: 'Large Commercial Factories',
      description: 'High-capacity, automated production lines for established snack manufacturers.',
      icon: Factory,
      color: 'from-purple-500 to-pink-600'
    },
    {
      title: 'Hotels & Catering Services',
      description: 'Reliable equipment designed for high-volume kitchen operations and catering needs.',
      icon: Store,
      color: 'from-blue-500 to-cyan-600'
    },
    {
      title: 'Export-Oriented Manufacturers',
      description: 'International standard machinery supporting businesses targeting global markets.',
      icon: Globe,
      color: 'from-green-500 to-emerald-600'
    }
  ];

  return (
    <section id="industries" className="py-12 md:py-20 bg-gradient-to-br from-gray-900 to-gray-800 text-white">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-8 md:mb-12"
        >
          <h2 className="font-poppins font-bold text-2xl md:text-4xl mb-4">
            Industries We <span className="text-red-400">Serve</span>
          </h2>
          <div className="w-24 h-1 bg-red-400 mx-auto mb-4"></div>
          <p className="text-gray-300 text-base md:text-lg max-w-3xl mx-auto">
            Providing specialized machinery solutions across multiple food processing sectors
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
          {industries.map((industry, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.2 }}
              className="relative group"
            >
              <div className={`absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl blur-xl ${industry.color}`}></div>

              <div className="relative bg-white/10 backdrop-blur-sm rounded-2xl p-5 md:p-8 grid grid-cols-[auto_1fr] content-start gap-x-4 md:block hover:bg-white/20 transition-all duration-300 h-full">
                <div className="row-span-2 md:mb-6 md:flex md:justify-center">
                  <industry.icon className="w-10 h-10 md:w-16 md:h-16 text-white" />
                </div>

                <h3 className="font-poppins font-bold text-lg md:text-xl mb-1 md:mb-4 md:text-center">
                  {industry.title}
                </h3>

                <p className="text-gray-300 leading-normal md:leading-relaxed md:text-center">
                  {industry.description}
                </p>

                <div className="hidden md:block mt-6 pt-6 border-t border-white/20 text-center">
                  <p className="text-sm text-gray-400">
                    Tailored Solutions
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mt-6 md:mt-12 text-center bg-white/5 rounded-2xl p-5 md:p-10 border border-white/10 max-w-4xl mx-auto"
        >
          <h3 className="text-lg md:text-2xl font-bold mb-2 md:mb-4 text-white">Serving All of Sri Lanka</h3>
          <p className="text-gray-300 text-base leading-relaxed">
            Based in Pethiyagoda, we serve clients island-wide. Whether you are operating in <strong>Colombo, Kandy, Gampaha, Kurunegala, or Galle</strong>, our delivery and installation teams are equipped to reach you. As the leading provider of <strong>murukku machines in Sri Lanka</strong>, we are committed to driving the success of food manufacturers in every province, from the Northern peninsula to the Southern coast.
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default Industries;