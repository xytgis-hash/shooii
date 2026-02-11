import React, { useState } from 'react';
import { Menu, X, Globe, Search, ShoppingBag, User } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface NavbarProps {
  lang: 'en' | 'zh';
  setLang: (lang: 'en' | 'zh') => void;
  view: string;
  setView: (view: string) => void;
  user: any;
  cartCount?: number;
  content: any; // Dynamic content for nav
  images?: any;
}

export const Navbar: React.FC<NavbarProps> = ({ lang, setLang, view, setView, user, cartCount = 0, content, images }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  // Secret admin trigger
  const [logoClicks, setLogoClicks] = useState(0);
  const resetTimeoutRef = React.useRef<any>(null);

  const handleLogoClick = () => {
    setLogoClicks(prev => prev + 1);
    
    // Clear existing timeout to prevent premature reset while clicking
    if (resetTimeoutRef.current) {
      clearTimeout(resetTimeoutRef.current);
    }
    
    // Reset clicks only if user stops clicking for 2 seconds
    resetTimeoutRef.current = setTimeout(() => setLogoClicks(0), 2000);
  };

  React.useEffect(() => {
    if (logoClicks >= 5) {
      setView('admin');
      setLogoClicks(0);
      if (resetTimeoutRef.current) clearTimeout(resetTimeoutRef.current);
    }
  }, [logoClicks, setView]);

  const t = content?.nav || {};

  React.useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className={`fixed top-0 w-full z-50 transition-all duration-500 ${
          isScrolled ? 'bg-white/95 backdrop-blur-md shadow-sm py-4' : 'bg-transparent py-6'
        } ${!isScrolled && view === 'home' ? 'text-white' : 'text-gray-900'}`}
      >
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
          {/* Logo */}
          <div 
            className="flex items-center space-x-2 cursor-pointer z-50 select-none" 
            onClick={() => {
              if (view !== 'home') {
                 setView('home');
              }
              handleLogoClick();
            }}
          >
            {images?.logo ? (
              <img 
                src={images.logo} 
                alt="Logo" 
                className={`h-10 w-auto object-contain transition-all duration-300 ${
                  isScrolled || view !== 'home' ? 'invert' : ''
                }`} 
              />
            ) : (
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-black text-xl transition-colors ${
                isScrolled || view !== 'home' ? 'bg-blue-600 text-white' : 'bg-white text-black'
              }`}>
                {(content?.brand || "M").charAt(0)}
              </div>
            )}
            {!images?.logo && (
              <span className={`text-2xl font-bold tracking-tighter uppercase ${
                isScrolled || view !== 'home' ? 'text-gray-900' : 'text-white'
              }`}>
                {content?.brand || "Mamba"}
              </span>
            )}
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-12">
            {['home', 'products', 'about'].map((item) => (
              <button
                key={item}
                onClick={() => setView(item)}
                className={`text-xs font-bold uppercase tracking-[0.2em] transition-all duration-300 relative group py-2 ${
                  view === item ? 'text-black' : 'text-gray-600 hover:text-black'
                } ${!isScrolled && view === 'home' && view !== item ? 'text-white/80 hover:text-white' : ''} ${!isScrolled && view === 'home' && view === item ? 'text-white' : ''}`}
              >
                {t[item] || item}
                <span className={`absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-[2px] bg-black transition-all duration-300 group-hover:w-full ${
                  view === item ? 'w-full' : ''
                } ${!isScrolled && view === 'home' ? 'bg-white' : ''}`} />
              </button>
            ))}
          </div>

          {/* Actions */}
          <div className="hidden md:flex items-center space-x-6">
            <div className={`relative flex items-center transition-all duration-300 ${isSearchOpen ? 'w-64 bg-gray-100 rounded-full px-4 py-2' : 'w-8'}`}>
              <Search 
                size={20} 
                className="cursor-pointer" 
                onClick={() => setIsSearchOpen(!isSearchOpen)}
              />
              {isSearchOpen && (
                <input 
                  type="text" 
                  placeholder="Search..." 
                  className="bg-transparent border-none outline-none ml-2 w-full text-sm text-black placeholder-gray-500"
                  autoFocus
                />
              )}
            </div>

            <button 
              onClick={() => setLang(lang === 'en' ? 'zh' : 'en')}
              className="hover:text-blue-500 transition-colors"
            >
              <Globe size={20} />
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <button 
            className="md:hidden z-50"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>
      </motion.nav>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed inset-0 bg-white z-40 flex flex-col justify-center items-center space-y-8 md:hidden"
          >
            {['home', 'products', 'about'].map((item) => (
              <button
                key={item}
                onClick={() => {
                  setView(item);
                  setIsMenuOpen(false);
                }}
                className="text-4xl font-black uppercase tracking-tighter text-gray-900 hover:text-blue-600 transition-colors"
              >
                {t[item] || item}
              </button>
            ))}
            <button 
              onClick={() => setLang(lang === 'en' ? 'zh' : 'en')}
              className="mt-8 px-6 py-3 border-2 border-gray-900 rounded-full font-bold uppercase tracking-widest"
            >
              {lang === 'en' ? 'Switch to 中文' : 'Switch to English'}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
