import React from 'react';
import { motion } from 'motion/react';
import { FEATURES } from '../lib/data';
import { Zap, Shield, Smartphone, ArrowRight } from 'lucide-react';

interface FeatureSectionProps {
  lang: 'en' | 'zh';
  content: any; // Dynamic content
}

export const FeatureSection: React.FC<FeatureSectionProps> = ({ lang, content }) => {
  const t = content?.features || {};

  return (
    <section className="py-32 bg-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <motion.span 
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="text-blue-600 font-bold uppercase tracking-widest text-xs mb-4 block"
          >
            Why Choose Us
          </motion.span>
          <motion.h2 
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl font-black mb-6 tracking-tight text-gray-900"
          >
            {t.title}
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-gray-600 font-medium"
          >
            {t.subtitle}
          </motion.p>
        </div>

        {/* Bento Grid Layout */}
        <div className="grid md:grid-cols-3 md:grid-rows-2 gap-6 h-auto md:h-[800px]">
          
          {/* Main Feature - Large */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="md:col-span-2 md:row-span-2 relative rounded-[2.5rem] overflow-hidden group bg-black"
          >
            <img 
              src="https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&q=80&w=2000"
              alt="Immersive Sound"
              className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80" />
            
            <div className="absolute bottom-0 left-0 p-10 md:p-14 w-full">
               <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-white text-black mb-6">
                 <Zap size={24} fill="currentColor" />
               </div>
               <h3 className="text-3xl md:text-5xl font-bold text-white mb-4 leading-tight">
                 {t.sound_title || 'Immersive Audio Technology'}
               </h3>
               <p className="text-white text-lg max-w-lg mb-8 font-medium">
                 {t.sound_desc || 'Our proprietary BassUp technology analyzes low frequencies in real-time and instantly increases the bass output.'}
               </p>
               <button className="flex items-center space-x-2 text-white font-bold group-hover:text-gray-300 transition-colors">
                 <span>Learn more about technology</span>
                 <ArrowRight size={18} />
               </button>
            </div>
          </motion.div>

          {/* Secondary Feature - Top Right */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="bg-gray-50 rounded-[2.5rem] p-10 flex flex-col justify-between hover:bg-gray-100 transition-colors relative overflow-hidden group"
          >
            <div className="z-10 relative">
               <div className="w-12 h-12 rounded-2xl bg-white text-black shadow-sm flex items-center justify-center mb-6">
                 <Shield size={24} />
               </div>
               <h3 className="text-2xl font-bold text-gray-900 mb-2">{t.design_title || 'Durability'}</h3>
               <p className="text-gray-600 font-medium">{t.design_desc || 'Built to withstand the elements with IPX7 ratings.'}</p>
            </div>
            <div className="absolute right-[-20%] bottom-[-20%] w-48 h-48 bg-gray-200 rounded-full blur-3xl group-hover:bg-blue-100 transition-colors opacity-50" />
          </motion.div>

          {/* Tertiary Feature - Bottom Right */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="bg-black rounded-[2.5rem] p-10 flex flex-col justify-between text-white relative overflow-hidden group"
          >
             <div className="z-10 relative">
               <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur text-white flex items-center justify-center mb-6">
                 <Smartphone size={24} />
               </div>
               <h3 className="text-2xl font-bold mb-2">{t.smart_title || 'Smart Connect'}</h3>
               <p className="text-white font-medium">{t.smart_desc || 'Seamless integration with our dedicated mobile app.'}</p>
            </div>
            {/* Abstract decorative circles */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full h-full border border-white/10 rounded-full scale-[2]" />
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full h-full border border-white/10 rounded-full scale-[1.5]" />
          </motion.div>

        </div>
      </div>
    </section>
  );
};
