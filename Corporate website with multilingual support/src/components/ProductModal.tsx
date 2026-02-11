import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ArrowRight, ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';

interface ProductModalProps {
  product: any;
  isOpen: boolean;
  onClose: () => void;
  lang: 'en' | 'zh';
}

export const ProductModal: React.FC<ProductModalProps> = ({ product, isOpen, onClose, lang }) => {
  if (!product) return null;

  const images = useMemo(() => {
     return product.images && product.images.length > 0 
       ? product.images 
       : (product.imageUrl ? [product.imageUrl] : []);
  }, [product]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  useEffect(() => {
    setActiveIndex(0);
    setIsLightboxOpen(false);
  }, [product]);

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveIndex((prev) => (prev + 1) % images.length);
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const activeImage = images[activeIndex];

  return (
    <>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8">
        <div 
          className="absolute inset-0 bg-black/80 backdrop-blur-md"
          onClick={onClose}
        />
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative bg-white w-full max-w-6xl h-full md:h-auto max-h-[90vh] rounded-[3rem] overflow-hidden shadow-2xl flex flex-col md:flex-row"
        >
          <button 
            onClick={onClose}
            className="absolute top-6 right-6 z-20 p-2 bg-black/10 hover:bg-black/20 rounded-full transition-colors backdrop-blur-md text-gray-800"
          >
            <X size={24} />
          </button>

          {/* Image Gallery */}
          <div className="w-full md:w-1/2 bg-[#F5F5F7] p-8 md:p-12 flex flex-col justify-between relative group select-none">
            {/* Main Image Area with Zoom */}
            <div 
              className="flex-1 flex items-center justify-center p-4 relative cursor-zoom-in overflow-hidden"
              onClick={() => setIsLightboxOpen(true)}
            >
              <motion.img 
                key={activeImage}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
                src={activeImage} 
                alt={product[`name_${lang}`]}
                className="max-h-[50vh] w-full object-contain mix-blend-multiply drop-shadow-2xl hover:scale-105 transition-transform duration-500"
              />
              
              {/* Zoom Hint */}
              <div className="absolute bottom-4 right-4 text-gray-400 pointer-events-none">
                 <ZoomIn size={20} />
              </div>
            </div>
            
            {/* Navigation Arrows */}
            {images.length > 1 && (
              <>
                <button 
                  onClick={handlePrev}
                  className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-white/80 hover:bg-white shadow-lg rounded-full text-gray-800 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 z-10"
                >
                  <ChevronLeft size={24} />
                </button>
                <button 
                  onClick={handleNext}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-white/80 hover:bg-white shadow-lg rounded-full text-gray-800 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 z-10"
                >
                  <ChevronRight size={24} />
                </button>
              </>
            )}

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex justify-center space-x-4 mt-8 px-4 overflow-x-auto pb-2">
                {images.map((img: string, idx: number) => (
                  <button
                    key={idx}
                    onClick={(e) => { e.stopPropagation(); setActiveIndex(idx); }}
                    className={`flex-shrink-0 w-16 h-16 rounded-xl border-2 overflow-hidden transition-all ${
                      activeIndex === idx ? 'border-black scale-110 shadow-lg' : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt={`Thumbnail ${idx}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Details */}
          <div className="w-full md:w-1/2 p-10 md:p-16 overflow-y-auto">
            <div className="h-full flex flex-col">
              <div className="mb-2">
                <span className="inline-block px-4 py-1 rounded-full bg-gray-100 text-gray-900 text-xs font-bold uppercase tracking-widest border border-gray-200">
                  {product.category?.replace('cat_', '').toUpperCase()}
                </span>
              </div>
              
              <h2 className="text-4xl md:text-5xl font-black mb-6 tracking-tight leading-tight">
                {product[`name_${lang}`]}
              </h2>
              
              <p className="text-xl text-gray-500 font-light leading-relaxed mb-12">
                {product[`description_${lang}`]}
              </p>

              <div className="mt-auto pt-8 border-t border-gray-100">
                 <div className="flex items-center justify-between mb-8">
                    <span className="text-3xl font-bold text-gray-900">${product.price}</span>
                    <div className="flex items-center space-x-2 text-green-600 font-bold text-sm">
                       <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                       <span>In Stock & Ready to Ship</span>
                    </div>
                 </div>
                 
                 <button className="w-full py-5 bg-black text-white rounded-full font-bold text-lg hover:bg-gray-900 transition-all flex items-center justify-center space-x-2 group">
                   <span>Contact Sales</span>
                   <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                 </button>
              </div>
            </div>
          </div>

        </motion.div>
      </div>

      {/* Full Screen Lightbox */}
      <AnimatePresence>
        {isLightboxOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] bg-black flex items-center justify-center"
            onClick={() => setIsLightboxOpen(false)}
          >
            <button 
              onClick={() => setIsLightboxOpen(false)}
              className="absolute top-6 right-6 z-20 p-2 text-white/50 hover:text-white transition-colors"
            >
              <X size={32} />
            </button>

            <motion.img 
              key={activeImage + '-lightbox'}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              src={activeImage} 
              className="max-w-full max-h-screen object-contain"
            />
            
            {/* Lightbox Navigation */}
            {images.length > 1 && (
              <>
                <button 
                  onClick={handlePrev}
                  className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 p-4 text-white/50 hover:text-white transition-colors"
                >
                  <ChevronLeft size={48} />
                </button>
                <button 
                  onClick={handleNext}
                  className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 p-4 text-white/50 hover:text-white transition-colors"
                >
                  <ChevronRight size={48} />
                </button>
              </>
            )}
            
            <div className="absolute bottom-6 left-0 right-0 text-center text-white/50 text-sm">
               {activeIndex + 1} / {images.length}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
