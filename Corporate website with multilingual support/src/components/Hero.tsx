import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowRight, Play } from 'lucide-react';
import { DEFAULT_IMAGES } from '../lib/data';

interface HeroProps {
  lang: 'en' | 'zh';
  setView: (view: string) => void;
  content: any;
  images: any;
}

export const Hero: React.FC<HeroProps> = ({ lang, setView, content, images }) => {
  const t = content?.hero || {};
  const bgImage = images?.hero_bg || DEFAULT_IMAGES.hero_bg;
  const containerRef = useRef(null);
  
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 500], [0, 200]);
  const opacity = useTransform(scrollY, [0, 300], [1, 0]);

  return (
    <div ref={containerRef} className="relative h-screen w-full overflow-hidden bg-black">
      {/* Parallax Background */}
      <motion.div 
        style={{ y, scale: 1.1 }}
        className="absolute inset-0 z-0"
      >
        <img 
          src={bgImage} 
          alt="Hero Background" 
          className="w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/80" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-transparent via-black/20 to-black/80" />
      </motion.div>

      {/* Main Content */}
      <div className="relative z-10 h-full max-w-7xl mx-auto px-6 flex flex-col justify-center items-center text-center">
        <motion.div 
          style={{ opacity }}
          className="max-w-5xl space-y-10"
        >
          {/* Brand Tag */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center justify-center space-x-4"
          >
            <div className="h-[1px] w-12 bg-white/40" />
            <span className="text-white/80 font-medium tracking-[0.4em] uppercase text-xs">
              {lang === 'zh' ? '定义未来声学' : 'Redefining Sound'}
            </span>
            <div className="h-[1px] w-12 bg-white/40" />
          </motion.div>

          {/* Title */}
          <motion.h1 
            initial={{ opacity: 0, y: 40, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ delay: 0.2, duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="text-6xl md:text-9xl font-black text-white tracking-tighter leading-[0.85] drop-shadow-2xl"
          >
            {t.title}
          </motion.h1>

          {/* Subtitle */}
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="text-lg md:text-2xl text-white font-medium leading-relaxed max-w-2xl mx-auto drop-shadow-md"
          >
            {t.subtitle}
          </motion.p>

          {/* Actions */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6, duration: 0.8 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-8"
          >
            <button 
              onClick={() => setView('products')}
              className="group relative px-12 py-5 bg-white text-black rounded-full overflow-hidden transition-all hover:scale-105 duration-300"
            >
              <span className="relative z-10 font-bold text-sm tracking-widest uppercase flex items-center">
                {t.cta_primary}
                <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
              </span>
              <div className="absolute inset-0 bg-blue-500 transform scale-x-0 origin-left group-hover:scale-x-100 transition-transform duration-500 cubic-bezier(0.19, 1, 0.22, 1)" />
              <span className="absolute inset-0 z-10 flex items-center justify-center font-bold text-sm tracking-widest uppercase text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                {t.cta_primary} <ArrowRight className="ml-2 w-4 h-4 translate-x-1" />
              </span>
            </button>

            
          </motion.div>
        </motion.div>
      </div>
      
      {/* Bottom Gradient for smooth transition */}
      <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-black to-transparent z-10" />
    </div>
  );
};
