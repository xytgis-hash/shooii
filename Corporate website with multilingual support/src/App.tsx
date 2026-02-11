import React, { useState, useEffect, useMemo } from 'react';
import { LogIn, Search, Package, ArrowRight, Eye, EyeOff, UserPlus, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Toaster, toast } from 'sonner@2.0.3';

// API
import { api, supabase } from './lib/api';

// Components
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ProductCard } from './components/ProductCard';
import { ProductModal } from './components/ProductModal';
import { Newsletter } from './components/Newsletter';
import { Footer } from './components/Footer';
import { AdminDashboard } from './components/AdminDashboard';
import { AboutSection } from './components/AboutSection';

// Data
import { translations, INITIAL_PRODUCTS, INITIAL_CATEGORIES, DEFAULT_IMAGES } from './lib/data';

export default function App() {
  const [lang, setLang] = useState<'en' | 'zh'>('en');
  const [view, setView] = useState('home'); 
  const [user, setUser] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  
  // Product Modal State
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);

  // Site Configuration State
  const [siteConfig, setSiteConfig] = useState<any>({
    content: translations,
    images: DEFAULT_IMAGES,
    categories: INITIAL_CATEGORIES,
    socials: {}
  });

  // Auth State
  const [loginEmail, setLoginEmail] = useState('admin@mamba.com');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  
  // Auth Loading
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (_event === 'SIGNED_IN') {
        toast.success(lang === 'zh' ? '欢迎回来' : 'Welcome back');
      } else if (_event === 'SIGNED_OUT') {
        toast.info(lang === 'zh' ? '已退出登录' : 'Signed out');
      }
    });

    return () => subscription.unsubscribe();
  }, [lang]);

  // Data Loading
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        // Load Config
        const config = await api.getConfig();
        if (config && Object.keys(config).length > 0) {
          setSiteConfig(config);
        }

        // Load Products
        const prodList = await api.getProducts();
        if (prodList && prodList.length > 0) {
           setProducts(prodList.sort((a: any, b: any) => (b.createdAt || 0) - (a.createdAt || 0)));
        } else {
           setProducts(INITIAL_PRODUCTS);
        }
      } catch (e) {
        console.error("Failed to load data", e);
        toast.error("无法加载数据，请检查网络");
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  // --- Handlers ---
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: loginEmail,
        password: loginPassword
      });
      if (error) {
         toast.error("登录失败，请检查账号密码"); 
      } else {
        setView('admin');
      }
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setAuthLoading(false);
    }
  };
  
  const handleSignup = async () => {
      try {
         const res = await api.signup(loginEmail, loginPassword);
         if (res.error) {
            toast.error(res.error);
         } else {
            toast.success("账号注册成功！请直接登录。");
         }
      } catch (e: any) {
         toast.error(e.message);
      }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setView('home');
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const id = formData.get('id') as string;
    
    let images: string[] = [];
    const imagesJSON = formData.get('imagesJSON') as string;
    if (imagesJSON) {
      try {
        images = JSON.parse(imagesJSON);
      } catch (e) {
        console.error("Error parsing images JSON", e);
      }
    }
    
    const legacyImageUrl = formData.get('imageUrl') as string;
    if (images.length === 0 && legacyImageUrl) {
        images = [legacyImageUrl];
    }

    // Find existing product to preserve fields
    const existingProduct = products.find(p => p.id === id);

    const isBestSeller = formData.get('isBestSeller') === 'on';
    let tags = existingProduct?.tags || [];
    // Ensure tags is an array
    if (!Array.isArray(tags)) tags = [];
    
    // Manage best_seller tag
    tags = tags.filter((t: string) => t !== 'best_seller');
    if (isBestSeller) tags.push('best_seller');

    const productData: any = {
      id: id || Math.random().toString(36).substr(2, 9),
      name_en: formData.get('name_en'),
      name_zh: formData.get('name_zh'),
      description_en: formData.get('description_en'),
      description_zh: formData.get('description_zh'),
      category: formData.get('category'),
      imageUrl: images[0] || '',
      images: images,
      tags: tags,
      status: formData.get('status'),
      price: Number(formData.get('price')) || 0,
      createdAt: existingProduct?.createdAt || Date.now(),
      updatedAt: Date.now()
    };
    
    // Optimistic update
    if (id) {
       setProducts(prev => prev.map(p => p.id === id ? productData : p));
    } else {
       setProducts(prev => [productData, ...prev]);
    }

    // Close modal if it's open in admin (handled by parent usually, but we can do it here if needed)
    // Actually the AdminDashboard handles the modal close, this just handles data save.
    
    const promise = api.saveProduct(productData);
    toast.promise(promise, {
      loading: 'Saving product...',
      success: '产品已保存',
      error: '保存失败'
    });

    try {
      await promise;
    } catch (e) {
      console.error("Save error:", e);
      // Revert optimistic update? For now keep it simple.
    }
  };

  const handleDelete = async (id: string) => {
    // Replaced confirm with custom UI or just rely on AdminDashboard to show confirm dialog before calling this
    // But since this is the handler, let's assume confirmation happened.
    
    setProducts(prev => prev.filter(p => p.id !== id));
    
    const promise = api.deleteProduct(id);
    toast.promise(promise, {
      loading: 'Deleting...',
      success: '产品已删除',
      error: '删除失败'
    });
  };

  const handleSaveConfig = async (newConfig: any) => {
    setSiteConfig(newConfig);
    const promise = api.saveConfig(newConfig);
    toast.promise(promise, {
      loading: 'Saving configuration...',
      success: '配置已更新',
      error: '配置保存失败'
    });
  };

  const handleUpload = async (file: File): Promise<string> => {
    try {
      const res = await api.uploadFile(file);
      return res.url;
    } catch (error) {
      console.error("Upload failed:", error);
      toast.error("Upload failed");
      throw error;
    }
  };

  // --- Derived State ---
  const filteredProducts = useMemo(() => {
    let list = [...products];
    if (view !== 'admin') {
      list = list.filter(p => p.status === 'online');
    }
    if (selectedCategory !== 'all') {
      list = list.filter(p => p.category === selectedCategory);
    }
    return list;
  }, [products, selectedCategory, view]);

  const t = siteConfig.content?.[lang] || translations[lang];
  const allCategories = siteConfig.categories || INITIAL_CATEGORIES;

  if (isLoading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-white">
        <Loader2 className="w-10 h-10 animate-spin text-gray-300" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-gray-900 font-sans selection:bg-blue-600 selection:text-white">
      <Toaster position="top-center" richColors />
      
      <Navbar 
        lang={lang} 
        setLang={setLang} 
        view={view} 
        setView={setView} 
        user={user} 
        content={t}
        images={siteConfig.images}
      />

      <AnimatePresence mode="wait">
        {view === 'home' && (
          <motion.div 
            key="home"
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
          >
            <Hero 
              lang={lang} 
              setView={setView} 
              content={t}
              images={siteConfig.images}
            />
            
            {/* Best Sellers Preview */}
            <section className="py-32 bg-white">
              <div className="max-w-[1400px] mx-auto px-6">
                <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
                  <div className="max-w-xl">
                    <span className="text-gray-500 font-bold uppercase tracking-[0.2em] text-xs mb-4 block">Collections</span>
                    <h2 className="text-5xl md:text-6xl font-black tracking-tight text-gray-900 leading-[0.9]">{t.products.best_seller}</h2>
                  </div>
                  <button onClick={() => setView('products')} className="group flex items-center space-x-2 text-lg font-bold hover:text-gray-600 transition-colors">
                    <span>{t.products.view_details}</span>
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
                
                <div className="grid md:grid-cols-3 gap-8 md:gap-12">
                  {products.filter(p => p.tags && p.tags.includes('best_seller')).slice(0, 3).map(p => (
                    <div key={p.id} className="h-full">
                      <ProductCard 
                        product={p} 
                        lang={lang} 
                        onClick={() => { setSelectedProduct(p); setIsProductModalOpen(true); }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Marquee / Trust Section */}
            <section className="py-20 border-t border-gray-100 bg-gray-50 overflow-hidden">
               <div className="max-w-7xl mx-auto px-6 text-center mb-10">
                 <p className="text-sm font-bold uppercase tracking-widest text-gray-400">Trusted by Global Partners</p>
               </div>
               <div className="flex justify-center space-x-12 md:space-x-24 opacity-30 grayscale flex-wrap gap-y-8">
                  {(siteConfig.partners || ['ANKER', 'JBL', 'SONY', 'BOSE', 'HARMAN']).map((partner: string, idx: number) => (
                    <div key={idx} className="text-2xl font-black uppercase">{partner}</div>
                  ))}
               </div>
            </section>

            <Newsletter lang={lang} content={t} />
          </motion.div>
        )}

        {view === 'products' && (
          <div key="products" className="pt-32 pb-24 max-w-7xl mx-auto px-6 animate-in fade-in">
            <div className="mb-12 space-y-8">
              <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-5xl md:text-7xl font-black tracking-tight"
              >
                {t.products.title}
              </motion.h1>
              
              {/* Filter Tabs */}
              <div className="flex flex-wrap gap-3">
                <button 
                  onClick={() => setSelectedCategory('all')}
                  className={`px-8 py-3 rounded-full text-sm font-bold transition-all ${selectedCategory === 'all' ? 'bg-black text-white shadow-lg scale-105' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                >
                  {t.products.filter_all}
                </button>
                {allCategories.map((cat: any) => (
                  <button 
                    key={cat.key}
                    onClick={() => setSelectedCategory(cat.key)}
                    className={`px-8 py-3 rounded-full text-sm font-bold transition-all ${selectedCategory === cat.key ? 'bg-black text-white shadow-lg scale-105' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                  >
                    {lang === 'en' ? cat.en : cat.zh}
                  </button>
                ))}
              </div>
            </div>

            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
                {filteredProducts.map(p => (
                  <div key={p.id} className="h-[480px]">
                     <ProductCard 
                       product={p} 
                       lang={lang} 
                       onClick={() => { setSelectedProduct(p); setIsProductModalOpen(true); }}
                     />
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-40 bg-gray-50 rounded-[2rem] border-2 border-dashed border-gray-200">
                <Package size={48} className="text-gray-300 mb-4" />
                <p className="text-gray-500 font-bold">No products found</p>
              </div>
            )}
          </div>
        )}

        {view === 'about' && (
          <motion.div key="about" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <AboutSection 
              lang={lang} 
              content={t} 
              images={siteConfig.images}
            />
            <Newsletter lang={lang} content={t} />
          </motion.div>
        )}

        {view === 'admin' && (
          <motion.div key="admin" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {user ? (
              <AdminDashboard 
                user={user} 
                products={products} 
                lang={lang} 
                handleLogout={handleLogout}
                handleSaveProduct={handleSaveProduct}
                handleDelete={handleDelete}
                siteConfig={siteConfig}
                handleSaveConfig={handleSaveConfig}
                onUpload={handleUpload}
              />
            ) : (
              <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
                <div className="bg-white p-10 rounded-3xl shadow-xl w-full max-w-md text-center">
                  <div className="w-16 h-16 bg-black text-white rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-black/20">
                    <LogIn size={24} />
                  </div>
                  <h2 className="text-2xl font-black mb-2 tracking-tight">企业管理后台</h2>
                  <p className="text-gray-500 mb-8 font-medium">Please sign in to continue</p>
                  
                  <form onSubmit={handleLogin} className="space-y-4 text-left">
                    <div>
                      <label className="block text-xs font-bold text-gray-400 mb-1 ml-1 uppercase">Email</label>
                      <input 
                        type="email"
                        value={loginEmail}
                        onChange={e => setLoginEmail(e.target.value)}
                        placeholder="admin@mamba.com"
                        className="w-full px-5 py-4 rounded-xl bg-gray-50 border-2 border-transparent focus:border-black focus:bg-white focus:ring-0 transition-all font-bold outline-none"
                        required
                        disabled={authLoading}
                      />
                    </div>
                    <div className="relative">
                      <label className="block text-xs font-bold text-gray-400 mb-1 ml-1 uppercase">Password</label>
                      <input 
                        type={showLoginPassword ? "text" : "password"}
                        value={loginPassword}
                        onChange={e => setLoginPassword(e.target.value)}
                        placeholder="••••••"
                        className="w-full px-5 py-4 rounded-xl bg-gray-50 border-2 border-transparent focus:border-black focus:bg-white focus:ring-0 transition-all font-bold outline-none"
                        required
                        disabled={authLoading}
                      />
                      <button 
                        type="button"
                        onClick={() => setShowLoginPassword(!showLoginPassword)}
                        className="absolute right-4 top-[2.2rem] text-gray-400 hover:text-gray-600 outline-none"
                      >
                        {showLoginPassword ? <Eye size={20} /> : <EyeOff size={20} />}
                      </button>
                    </div>
                    <button 
                      type="submit" 
                      disabled={authLoading}
                      className="w-full py-4 bg-black text-white rounded-xl font-bold hover:bg-gray-800 transition-all shadow-xl hover:shadow-2xl hover:-translate-y-1 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {authLoading && <Loader2 className="animate-spin" size={20} />}
                      {authLoading ? 'Signing in...' : '登录系统'}
                    </button>
                  </form>
                  
                  <div className="mt-8 pt-6 border-t border-gray-100 flex justify-center">
                    <button 
                       onClick={handleSignup} 
                       className="text-xs font-bold text-gray-400 hover:text-black flex items-center gap-1 transition-colors"
                    >
                      <UserPlus size={14} /> 注册管理员账号 (首次使用)
                    </button>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      
      <Footer 
        lang={lang} 
        setView={setView} 
        setCategory={setSelectedCategory} 
        content={t} 
        images={siteConfig.images}
        categories={allCategories}
        socials={siteConfig.socials}
      />

      {/* Product Detail Modal */}
      <AnimatePresence>
        {isProductModalOpen && selectedProduct && (
          <ProductModal 
            product={selectedProduct}
            isOpen={isProductModalOpen}
            onClose={() => setIsProductModalOpen(false)}
            lang={lang}
          />
        )}
      </AnimatePresence>
    </div>
  );
}