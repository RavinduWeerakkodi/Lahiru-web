
import React from 'react';
import { MotionConfig } from 'framer-motion';
import { Toaster } from '@/components/ui/toaster';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import About from '@/components/About';
import Products from '@/components/Products';
import Industries from '@/components/Industries';
import WhyChooseUs from '@/components/WhyChooseUs';
import Testimonials from '@/components/Testimonials';
import Faq from '@/components/Faq';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/WhatsAppButton';

function Home() {
    return (
        <MotionConfig reducedMotion="user">
            <div className="min-h-screen bg-white">
                <Header />
                <main>
                    <Hero />
                    <About />
                    <Products />
                    <Industries />
                    <WhyChooseUs />
                    <Testimonials />
                    <Faq />
                    <Contact />
                </main>
                <Footer />
                <WhatsAppButton />
                <Toaster />
            </div>
        </MotionConfig>
    );
}

export default Home;
