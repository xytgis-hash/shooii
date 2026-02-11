import React from 'react';
import { motion } from 'motion/react';
import { Award, Users, Globe, Mic2 } from 'lucide-react';
import { DEFAULT_IMAGES } from '../lib/data';

interface AboutSectionProps {
  lang: 'en' | 'zh';
  content: any;
  images: any;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ lang, content, images }) => {
  const t = content?.about || {};
  const bgImage = images?.about_bg || DEFAULT_IMAGES.about_bg;

  const statsIcons = [Award, Globe, Mic2, Users];

  return (
    <div className="pt-32 pb-24 min-h-screen bg-white">
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-6 mb-24">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-4xl mx-auto"
        >
          <h1 className="text-5xl md:text-7xl font-black mb-8 tracking-tighter text-gray-900">
            {t.title}
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 font-medium leading-relaxed">
            {t.subtitle}
          </p>
        </motion.div>
      </div>

      {/* Image Banner */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        className="w-full h-[50vh] md:h-[70vh] relative overflow-hidden mb-24"
      >
        <img 
          src={bgImage} 
          alt="Team working together" 
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/20" />
      </motion.div>

      {/* Content Grid */}
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-2 gap-16 items-start mb-24">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="space-y-8"
          >
            <div>
              <h2 className="text-3xl font-bold mb-4">{t.story_title}</h2>
              <p className="text-gray-600 leading-loose text-lg">
                {t.story_desc}
              </p>
            </div>
            <div>
              <h2 className="text-3xl font-bold mb-4">{t.mission_title}</h2>
              <p className="text-gray-600 leading-loose text-lg">
                {t.mission_desc}
              </p>
            </div>
          </motion.div>

          <motion.div 
             initial={{ opacity: 0, x: 20 }}
             whileInView={{ opacity: 1, x: 0 }}
             viewport={{ once: true }}
             className="bg-gray-50 p-10 rounded-3xl"
          >
            <h2 className="text-3xl font-bold mb-8">{t.values_title}</h2>
            <div className="flex flex-wrap gap-4">
              {t.values_desc && t.values_desc.split(',').map((val: string, idx: number) => (
                <span key={idx} className="px-6 py-3 bg-white shadow-sm rounded-full font-bold text-lg text-black border border-gray-100">
                  {val.trim()}
                </span>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 border-t border-gray-100 pt-16">
          {t.stats && t.stats.map((stat: any, index: number) => {
            const Icon = statsIcons[index % statsIcons.length];
            return (
              <motion.div 
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="text-center"
              >
                <Icon size={32} className="mx-auto mb-4 text-black" />
                <div className="text-4xl md:text-5xl font-black text-gray-900 mb-2">{stat.value}</div>
                <div className="text-gray-600 font-bold uppercase tracking-wider text-sm">{stat.label}</div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
