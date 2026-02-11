import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowRight, Mail } from 'lucide-react';

interface NewsletterProps {
  lang: 'en' | 'zh';
  content: any;
}

export const Newsletter: React.FC<NewsletterProps> = ({ lang, content }) => {
  const t = content?.newsletter || {};
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"]
  });

  const y = useTransform(scrollYProgress, [0, 1], [100, -100]);

  return (
    <section ref={ref} className="py-32 bg-black text-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          
          <div>
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              className="text-5xl md:text-7xl font-black mb-8 tracking-tighter leading-tight"
            >
              {t.title}
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-xl text-white font-light mb-12 max-w-md"
            >
              {t.desc}
            </motion.p>
          </div>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-10 rounded-[2.5rem]">
            <form className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-white">Email Address</label>
                <input 
                  type="email" 
                  placeholder={t.placeholder}
                  className="w-full bg-transparent border-b border-white/20 py-4 text-xl text-white placeholder-white/50 focus:outline-none focus:border-white transition-colors"
                />
              </div>
              <div className="pt-4">
                <button 
                  type="button"
                  className="w-full py-5 bg-white text-black rounded-full font-bold text-lg hover:bg-gray-200 transition-colors flex items-center justify-center group"
                >
                  <span>{t.button}</span>
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
              <p className="text-xs text-white/60 text-center">{t.disclaimer}</p>
            </form>
          </div>

        </div>
      </div>
      
      {/* Decorative */}
      <motion.div style={{ y }} className="absolute right-0 top-1/4 w-[500px] h-[500px] bg-white/5 blur-[120px] rounded-full pointer-events-none" />
    </section>
  );
};
