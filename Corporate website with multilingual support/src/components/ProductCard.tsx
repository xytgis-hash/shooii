import React from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';

interface ProductCardProps {
  product: any;
  lang: 'en' | 'zh';
  onClick: () => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, lang, onClick }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      className="group cursor-pointer flex flex-col h-full"
      onClick={onClick}
    >
      {/* Image Area - Ultra clean, large, gray background like Apple */}
      <div className="relative aspect-[4/5] bg-[#F5F5F7] rounded-[2rem] overflow-hidden mb-6 transition-all duration-500 group-hover:shadow-2xl group-hover:shadow-gray-200">
        <motion.img 
          whileHover={{ scale: 1.05 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          src={product.imageUrl} 
          alt={product[`name_${lang}`]}
          className="w-full h-full object-cover mix-blend-multiply p-4"
        />
        
        {/* Minimal Tags */}
        {product.tags && product.tags.includes('new') && (
          <div className="absolute top-6 left-6 px-3 py-1 bg-black text-white text-[10px] font-bold uppercase tracking-widest rounded-full">
            New
          </div>
        )}

        {/* Floating Action Button */}
        <div className="absolute bottom-6 right-6 w-12 h-12 bg-black rounded-full flex items-center justify-center shadow-lg opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 delay-75 z-10">
          <ArrowUpRight size={20} className="text-white" />
        </div>
      </div>

      {/* Text Info - Minimalist */}
      <div className="space-y-1 px-2">
        <div className="flex justify-between items-start">
          <h3 className="text-2xl font-bold text-gray-900 tracking-tight leading-tight group-hover:text-black transition-colors">
            {product[`name_${lang}`]}
          </h3>
          <span className="text-lg font-bold text-gray-900">
            ${product.price ? product.price.toLocaleString() : '-'}
          </span>
        </div>
        <p className="text-sm text-gray-600 font-semibold line-clamp-1 tracking-wide">
          {product.category ? product.category.replace('cat_', '').toUpperCase() : 'AUDIO'}
        </p>
      </div>
    </motion.div>
  );
};
