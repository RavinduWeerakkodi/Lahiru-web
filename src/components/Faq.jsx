import React from 'react';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';

const faqs = [
  {
    question: 'What machines does Lahiru Enterprises make?',
    answer: 'We make murukku making machines, murukku dough mixers, deep fryers with unloaders, dodol and musket making machines, steamers, and strainers and molds. We also build machines for mixture and sev.'
  },
  {
    question: 'How much does a murukku machine cost in Sri Lanka?',
    answer: 'The price depends on the machine and any custom work you need. Call 077 222 7556 or message us on WhatsApp for a quote.'
  },
  {
    question: 'Do you deliver and install machines outside Colombo?',
    answer: 'Yes. We deliver and install island-wide, including Kandy, Gampaha, Kurunegala, and Galle.'
  },
  {
    question: 'Can you build a custom machine?',
    answer: 'Yes. We manufacture machines for the murukku industry to suit your factory layout and production capacity.'
  },
  {
    question: 'Are your machines suitable for a small home business?',
    answer: 'Yes. We supply compact, easy-to-operate machines for home-based businesses, as well as high-capacity automated lines for large factories.'
  },
  {
    question: 'Are the machines made of stainless steel?',
    answer: 'We use food-grade stainless steel. Our deep fryers are available in stainless steel or mild steel.'
  },
  {
    question: 'Do you provide repairs and spare parts?',
    answer: 'Yes. We provide maintenance, spare parts, and technical support for all our machines.'
  }
];

const structuredData = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map(({ question, answer }) => ({
    '@type': 'Question',
    name: question,
    acceptedAnswer: { '@type': 'Answer', text: answer }
  }))
});

const Faq = () => {
  const fadeUp = {
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.6 }
  };

  return (
    <section id="faq" className="py-12 md:py-16 bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData }} />
      <div className="container mx-auto px-4 grid lg:grid-cols-[1fr_2fr] gap-8 lg:gap-16">
        <motion.div {...fadeUp}>
          <h2 className="font-poppins font-bold text-2xl md:text-4xl text-gray-900 mb-4">
            Common <span className="text-[#8B0000]">Questions</span>
          </h2>
          <div className="w-24 h-1 bg-[#8B0000] mb-4"></div>
          <p className="text-gray-600 text-base md:text-lg max-w-xl">
            Quick answers about our machines, prices, and delivery
          </p>
        </motion.div>

        <motion.div {...fadeUp} className="border-y border-gray-300 divide-y divide-gray-300">
          {faqs.map(({ question, answer }) => (
            <details key={question} className="group">
              <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 py-4 [&::-webkit-details-marker]:hidden">
                <h3 className="font-poppins font-bold text-base md:text-lg text-gray-900">{question}</h3>
                <Plus aria-hidden="true" className="w-5 h-5 shrink-0 text-[#8B0000] motion-safe:transition-transform group-open:rotate-45" />
              </summary>
              <p className="pb-5 pr-9 text-gray-600">{answer}</p>
            </details>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default Faq;
