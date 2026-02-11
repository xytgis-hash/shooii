import React, { useState } from 'react';
import { 
  Plus, 
  Edit, 
  Trash2, 
  X,
  LogOut,
  Save,
  Layout,
  Type,
  List,
  Upload,
  Settings,
  Lock,
  Eye,
  EyeOff,
  Package,
  Tags,
  Link,
  MessageSquare,
  Users,
  Search,
  ChevronDown,
  ChevronRight,
  Globe,
  Loader2,
  Database
} from 'lucide-react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner@2.0.3';
import { supabase, getCurrentConfig, updateSupabaseConfig, resetSupabaseConfig } from '../lib/api';
import { INITIAL_CATEGORIES } from '../lib/data';
import { ImageUploader } from './ImageUploader';

interface AdminDashboardProps {
  user: any;
  products: any[];
  lang: 'en' | 'zh';
  handleLogout: () => void;
  handleSaveProduct: (e: React.FormEvent) => void;
  handleDelete: (id: string) => void;
  siteConfig: any;
  handleSaveConfig: (newConfig: any) => void;
  onUpload?: (file: File) => Promise<string>;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ 
  user, 
  products, 
  lang, 
  handleLogout, 
  handleSaveProduct, 
  handleDelete,
  siteConfig,
  handleSaveConfig,
  onUpload
}) => {
  const [activeTab, setActiveTab] = useState<'products' | 'categories' | 'content' | 'settings'>('products');
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingImages, setEditingImages] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Password change state
  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [isPasswordLoading, setIsPasswordLoading] = useState(false);

  // Supabase Config State
  const [dbConfig, setDbConfig] = useState({ url: '', key: '' });
  const [isDbConfigCustom, setIsDbConfigCustom] = useState(false);

  // Local state for editing site config form
  const [configForm, setConfigForm] = useState<any>(null);
  
  // Accordion state for config
  const [openConfigSection, setOpenConfigSection] = useState<string | null>('branding');

  React.useEffect(() => {
    if (siteConfig) {
      setConfigForm(JSON.parse(JSON.stringify(siteConfig)));
    }
  }, [siteConfig]);

  React.useEffect(() => {
    const cfg = getCurrentConfig();
    setDbConfig({ url: cfg.url || '', key: cfg.key || '' });
    setIsDbConfigCustom(cfg.isCustom);
  }, []);

  const handleConfigChange = (path: string[], value: any) => {
    setConfigForm((prev: any) => {
      const newConfig = { ...prev };
      let current = newConfig;
      for (let i = 0; i < path.length - 1; i++) {
        if (!current[path[i]]) current[path[i]] = {};
        current = current[path[i]];
      }
      current[path[path.length - 1]] = value;
      return newConfig;
    });
  };

  const saveConfig = () => {
    handleSaveConfig(configForm);
  };

  const handleSaveDbConfig = () => {
     if(!dbConfig.url || !dbConfig.key) return toast.error("Please fill all fields");
     if(confirm("更新数据库配置将刷新页面。确定继续吗？")) {
       updateSupabaseConfig(dbConfig.url, dbConfig.key);
     }
  };

  const handleResetDbConfig = () => {
     if(confirm("确定重置为默认数据库配置吗？")) {
       resetSupabaseConfig();
     }
  };

  // --- Category Management ---
  const [newCategory, setNewCategory] = useState({ key: '', en: '', zh: '' });
  
  const getCategories = () => {
    return configForm?.categories || INITIAL_CATEGORIES;
  };

  const handleAddCategory = () => {
    if (!newCategory.key || !newCategory.en || !newCategory.zh) {
       toast.error("请填写所有字段");
       return;
    }
    const currentCats = getCategories();
    // Check key uniqueness
    if (currentCats.find((c: any) => c.key === newCategory.key)) {
       toast.error("分类键值必须唯一");
       return;
    }

    const updatedCats = [...currentCats, newCategory];
    setConfigForm({ ...configForm, categories: updatedCats });
    setNewCategory({ key: '', en: '', zh: '' });
    toast.success("分类已添加，请记得点击保存更改");
  };

  const handleDeleteCategory = (key: string) => {
    if (!confirm("确定删除此分类？")) return;
    const currentCats = getCategories();
    const updatedCats = currentCats.filter((c: any) => c.key !== key);
    setConfigForm({ ...configForm, categories: updatedCats });
    toast.success("分类已移除");
  };

  // --- Product Management ---
  const openProductModal = (product: any = {}) => {
    setEditingProduct(product);
    setEditingImages(product.images || (product.imageUrl ? [product.imageUrl] : []));
    setShowProductModal(true);
  };

  const onProductSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingImages.length === 0) {
      toast.error("请至少上传一张图片");
      return;
    }
    handleSaveProduct(e);
    setShowProductModal(false);
  };
  
  const filteredProducts = products.filter(p => 
    p.name_en?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.name_zh?.includes(searchTerm) ||
    p.category?.includes(searchTerm)
  );

  const handleSavePassword = async () => {
    if (!passwords.current) return toast.error("请输入当前密码");
    if (!passwords.new) return toast.error("请输入新密码");
    if (passwords.new.length < 6) return toast.error("新密码长度不能少于 6 位");
    if (passwords.new === passwords.current) return toast.error("新密码不能与当前密码相同");
    if (passwords.new !== passwords.confirm) return toast.error("两次输入的密码不一致");
    
    setIsPasswordLoading(true);
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: passwords.current
      });

      if (signInError) {
        toast.error("当前密码错误");
        setIsPasswordLoading(false);
        return;
      }

      const { error: updateError } = await supabase.auth.updateUser({
        password: passwords.new
      });

      if (updateError) throw updateError;

      setPasswords({ current: '', new: '', confirm: '' });
      toast.success("密码修改成功！下次登录请使用新密码。");
    } catch (err: any) {
      console.error("Failed to update password:", err);
      toast.error(`密码更新失败: ${err.message || "未知错误"}`);
    } finally {
      setIsPasswordLoading(false);
    }
  };

  const t = siteConfig?.content?.[lang]?.admin || { dashboard: "运营仪表盘", add_product: "添加产品" };

  // Helper for Tabs
  const TabButton = ({ id, icon: Icon, label }: any) => (
    <button 
      onClick={() => setActiveTab(id)}
      className={`relative px-6 py-3 rounded-full font-bold text-sm transition-all duration-300 flex items-center gap-2 ${activeTab === id ? 'text-white' : 'text-gray-500 hover:text-black hover:bg-gray-100'}`}
    >
      {activeTab === id && (
        <motion.div 
          layoutId="activeTab"
          className="absolute inset-0 bg-black rounded-full"
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        />
      )}
      <span className="relative z-10 flex items-center gap-2">
        <Icon size={16} /> {label}
      </span>
    </button>
  );

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="pt-32 pb-24 max-w-7xl mx-auto px-6 animate-in fade-in">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
          <div>
            <h1 className="text-4xl font-black mb-2 text-gray-900 tracking-tight">{t.dashboard}</h1>
            <p className="text-gray-500 font-medium">Manage your global inventory and content</p>
          </div>
          <div className="flex items-center gap-4">
             <div className="px-4 py-2 bg-gray-100 rounded-full text-xs font-bold text-gray-500 flex items-center gap-2">
               <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
               {user?.email}
             </div>
             <button 
              onClick={handleLogout}
              className="p-3 rounded-full bg-gray-100 hover:bg-red-50 hover:text-red-600 transition-colors"
              title="Sign Out"
             >
               <LogOut size={20} />
             </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 mb-10 p-2 bg-white rounded-full border border-gray-100 shadow-sm w-fit">
          <TabButton id="products" icon={Package} label="产品管理" />
          <TabButton id="categories" icon={Tags} label="分类管理" />
          <TabButton id="content" icon={Layout} label="网站内容" />
          <TabButton id="settings" icon={Settings} label="系统设置" />
        </div>

        {/* PRODUCTS TAB */}
        {activeTab === 'products' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
               {/* Search Bar */}
               <div className="relative w-full md:w-96 group">
                 <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-black transition-colors" size={20} />
                 <input 
                   type="text"
                   placeholder="搜索产品名称、分类..."
                   value={searchTerm}
                   onChange={e => setSearchTerm(e.target.value)}
                   className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-gray-100 focus:border-black outline-none transition-all shadow-sm"
                 />
               </div>

               <button 
                onClick={() => openProductModal({})}
                className="flex items-center space-x-2 bg-black text-white px-6 py-3 rounded-xl font-bold hover:bg-gray-800 shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1 active:translate-y-0"
               >
                <Plus size={18} />
                <span>添加产品</span>
               </button>
            </div>

            <div className="bg-white rounded-[2rem] border border-gray-100 shadow-xl shadow-gray-200/50 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left whitespace-nowrap">
                  <thead className="bg-gray-50/50 border-b border-gray-100">
                    <tr>
                      <th className="px-8 py-5 text-xs font-black text-gray-400 uppercase tracking-widest">产品信息</th>
                      <th className="px-8 py-5 text-xs font-black text-gray-400 uppercase tracking-widest">分类 / 标签</th>
                      <th className="px-8 py-5 text-xs font-black text-gray-400 uppercase tracking-widest">价格</th>
                      <th className="px-8 py-5 text-xs font-black text-gray-400 uppercase tracking-widest">状态</th>
                      <th className="px-8 py-5 text-xs font-black text-gray-400 uppercase tracking-widest text-right">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredProducts.length > 0 ? filteredProducts.map((p, idx) => (
                      <motion.tr 
                        key={p.id} 
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="hover:bg-blue-50/30 transition-colors group"
                      >
                        <td className="px-8 py-4">
                          <div className="flex items-center space-x-5">
                            <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-gray-100 shadow-sm group-hover:shadow-md transition-all">
                                <img src={p.imageUrl || (p.images && p.images[0])} className="w-full h-full object-cover" />
                            </div>
                            <div>
                              <p className="font-bold text-gray-900 text-base">{p.name_en}</p>
                              <p className="text-xs font-medium text-gray-400 mt-0.5">{p.name_zh}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-4">
                          <div className="flex flex-col items-start gap-2">
                            <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-lg text-[10px] font-bold uppercase tracking-wide border border-gray-200">
                              {p.category}
                            </span>
                            <div className="flex gap-1">
                                {p.tags?.includes('best_seller') && (
                                    <span className="w-2 h-2 rounded-full bg-black" title="Best Seller"></span>
                                )}
                                {p.tags?.includes('new') && (
                                    <span className="w-2 h-2 rounded-full bg-gray-400" title="New"></span>
                                )}
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-4 font-mono text-sm font-medium text-gray-600">
                            {p.price > 0 ? `$${p.price}` : '-'}
                        </td>
                        <td className="px-8 py-4">
                          {p.status === 'online' ? (
                            <div className="inline-flex items-center text-green-700 text-[10px] font-bold bg-green-50 px-3 py-1.5 rounded-full border border-green-100">
                              <span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-2 animate-pulse"></span> 上架中
                            </div>
                          ) : (
                            <div className="inline-flex items-center text-gray-500 text-[10px] font-bold bg-gray-100 px-3 py-1.5 rounded-full border border-gray-200">
                              <span className="w-1.5 h-1.5 rounded-full bg-gray-400 mr-2"></span> 已下架
                            </div>
                          )}
                        </td>
                        <td className="px-8 py-4 text-right">
                          <div className="flex justify-end space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button 
                              onClick={() => openProductModal(p)}
                              className="p-2 text-gray-600 hover:bg-gray-100 hover:text-black rounded-lg transition-colors"
                              title="编辑"
                            >
                              <Edit size={16} />
                            </button>
                            <button 
                              onClick={() => {
                                if(confirm("确定要删除吗？")) handleDelete(p.id);
                              }}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="删除"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    )) : (
                        <tr>
                            <td colSpan={5} className="py-20 text-center text-gray-400 font-medium">
                                没有找到相关产品
                            </td>
                        </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {/* CATEGORIES TAB */}
        {activeTab === 'categories' && configForm && (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-8">
             <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-xl">
               <h3 className="text-xl font-bold flex items-center gap-2 mb-6 text-gray-900"><List size={20} /> 分类管理</h3>
               
               {/* Add New */}
               <div className="bg-gray-50 p-6 rounded-2xl mb-8 border border-gray-100 relative overflow-hidden">
                 <div className="absolute top-0 right-0 p-4 opacity-5">
                    <Tags size={100} />
                 </div>
                 <h4 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-4 flex items-center gap-2">
                    <Plus size={14} /> 添加新分类
                 </h4>
                 <div className="grid md:grid-cols-4 gap-4 items-end relative z-10">
                    <div>
                      <label className="block text-xs font-bold text-gray-400 mb-1">KEY (唯一标识)</label>
                      <input 
                         value={newCategory.key || ''} 
                         onChange={e => setNewCategory({...newCategory, key: e.target.value})}
                         className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:border-black outline-none transition-colors"
                         placeholder="e.g. speakers"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-400 mb-1">英文名称</label>
                      <input 
                         value={newCategory.en || ''} 
                         onChange={e => setNewCategory({...newCategory, en: e.target.value})}
                         className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:border-black outline-none transition-colors"
                         placeholder="Speakers"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-400 mb-1">中文名称</label>
                      <input 
                         value={newCategory.zh || ''} 
                         onChange={e => setNewCategory({...newCategory, zh: e.target.value})}
                         className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:border-black outline-none transition-colors"
                         placeholder="音箱"
                      />
                    </div>
                    <button 
                      onClick={handleAddCategory}
                      className="h-[46px] bg-black text-white rounded-xl font-bold hover:bg-gray-800 transition-all active:scale-95 flex items-center justify-center shadow-lg"
                    >
                      <Plus size={18} className="mr-2" /> 添加
                    </button>
                 </div>
               </div>

               {/* List */}
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 {(configForm.categories || INITIAL_CATEGORIES).map((cat: any) => (
                   <motion.div layout key={cat.key} className="flex items-center justify-between p-5 bg-white border border-gray-100 rounded-2xl shadow-sm hover:shadow-md transition-all group">
                      <div className="flex items-center gap-4">
                         <div className="w-10 h-10 rounded-full bg-gray-100 text-black flex items-center justify-center">
                            <Tags size={18} />
                         </div>
                         <div>
                           <div className="flex items-baseline gap-2">
                               <h4 className="font-bold text-gray-900">{cat.en}</h4>
                               <span className="text-sm text-gray-500 font-medium">{cat.zh}</span>
                           </div>
                           <span className="text-xs font-mono text-gray-400 bg-gray-50 px-2 py-0.5 rounded mt-1 inline-block">{cat.key}</span>
                         </div>
                      </div>
                      <button 
                        onClick={() => handleDeleteCategory(cat.key)}
                        className="w-10 h-10 flex items-center justify-center text-gray-300 hover:bg-red-50 hover:text-red-500 rounded-xl transition-all"
                      >
                        <Trash2 size={18} />
                      </button>
                   </motion.div>
                 ))}
               </div>
               
               <div className="flex justify-end pt-6 border-t border-gray-100 mt-8">
                 <button 
                   onClick={saveConfig}
                   className="flex items-center space-x-2 bg-black text-white px-8 py-4 rounded-full font-bold hover:bg-gray-800 shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all"
                 >
                   <Save size={20} />
                   <span>保存更改</span>
                 </button>
               </div>
             </div>
          </motion.div>
        )}

        {/* CONTENT TAB */}
        {activeTab === 'content' && configForm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 max-w-5xl mx-auto">
             
             {/* Collapsible Section Component */}
             {[
               { id: 'branding', icon: Layout, title: '品牌形象 & Logo', desc: '设定网站Logo、名称和Slogan' },
               { id: 'hero', icon: Globe, title: '首屏 (Hero) 区域', desc: '设定首页最上方的欢迎区域' },
               { id: 'about', icon: Type, title: '关于我们页面', desc: '设定品牌故事和价值观内容' }
             ].map((section) => (
                <div key={section.id} className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden transition-all hover:shadow-md">
                   <button 
                    onClick={() => setOpenConfigSection(openConfigSection === section.id ? null : section.id)}
                    className="w-full px-8 py-6 flex items-center justify-between text-left focus:outline-none"
                   >
                      <div className="flex items-center gap-4">
                         <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${openConfigSection === section.id ? 'bg-black text-white' : 'bg-gray-100 text-gray-500'}`}>
                            <section.icon size={24} />
                         </div>
                         <div>
                            <h3 className="font-bold text-lg text-gray-900">{section.title}</h3>
                            <p className="text-sm text-gray-500">{section.desc}</p>
                         </div>
                      </div>
                      {openConfigSection === section.id ? <ChevronDown /> : <ChevronRight className="text-gray-300" />}
                   </button>
                   
                   <AnimatePresence>
                      {openConfigSection === section.id && (
                        <motion.div 
                          initial={{ height: 0, opacity: 0 }} 
                          animate={{ height: 'auto', opacity: 1 }} 
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                           <div className="px-8 pb-8 pt-2 border-t border-gray-100 space-y-8">
                              {/* Branding Content */}
                              {section.id === 'branding' && (
                                <>
                                  <div className="space-y-4">
                                     <label className="text-sm font-bold text-gray-900">品牌 Logo</label>
                                     <div className="flex items-center gap-6">
                                        <div className="w-24 h-24 rounded-2xl bg-gray-50 border border-dashed border-gray-200 flex items-center justify-center p-2 overflow-hidden">
                                           {configForm.images?.logo ? (
                                              <img src={configForm.images.logo} className="w-full h-full object-contain" />
                                           ) : (
                                              <span className="text-xs text-gray-400">No Logo</span>
                                           )}
                                        </div>
                                        <div className="flex-1">
                                            <ImageUploader 
                                                images={configForm.images?.logo ? [configForm.images.logo] : []} 
                                                onChange={(imgs) => handleConfigChange(['images', 'logo'], imgs[0] || '')}
                                                onUpload={onUpload}
                                            />
                                        </div>
                                     </div>
                                  </div>
                                  <div className="grid md:grid-cols-2 gap-6">
                                    <div className="space-y-4">
                                      <label className="text-sm font-bold text-gray-900">品牌名称 (中/英)</label>
                                      <input 
                                        value={configForm.content?.en?.brand || ''}
                                        onChange={(e) => handleConfigChange(['content', 'en', 'brand'], e.target.value)}
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-black transition-colors"
                                        placeholder="English Name"
                                      />
                                      <input 
                                        value={configForm.content?.zh?.brand || ''}
                                        onChange={(e) => handleConfigChange(['content', 'zh', 'brand'], e.target.value)}
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-black transition-colors"
                                        placeholder="中文名称"
                                      />
                                    </div>
                                    <div className="space-y-4">
                                      <label className="text-sm font-bold text-gray-900">Slogan (中/英)</label>
                                      <input 
                                        value={configForm.content?.en?.footer?.slogan || ''}
                                        onChange={(e) => handleConfigChange(['content', 'en', 'footer', 'slogan'], e.target.value)}
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-black transition-colors"
                                        placeholder="English Slogan"
                                      />
                                      <input 
                                        value={configForm.content?.zh?.footer?.slogan || ''}
                                        onChange={(e) => handleConfigChange(['content', 'zh', 'footer', 'slogan'], e.target.value)}
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-black transition-colors"
                                        placeholder="中文 Slogan"
                                      />
                                    </div>
                                  </div>
                                </>
                              )}

                              {/* Hero Content */}
                              {section.id === 'hero' && (
                                <>
                                  <div className="space-y-4">
                                     <label className="text-sm font-bold text-gray-900">背景大图</label>
                                     <ImageUploader 
                                        images={configForm.images?.hero_bg ? [configForm.images.hero_bg] : []} 
                                        onChange={(imgs) => handleConfigChange(['images', 'hero_bg'], imgs[0] || '')}
                                        onUpload={onUpload}
                                     />
                                  </div>
                                  <div className="grid md:grid-cols-2 gap-6">
                                     <div>
                                        <label className="text-sm font-bold text-gray-900 mb-2 block">主标题</label>
                                        <input 
                                          value={configForm.content?.en?.hero?.title || ''}
                                          onChange={(e) => handleConfigChange(['content', 'en', 'hero', 'title'], e.target.value)}
                                          className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl mb-2"
                                          placeholder="English Title"
                                        />
                                        <input 
                                          value={configForm.content?.zh?.hero?.title || ''}
                                          onChange={(e) => handleConfigChange(['content', 'zh', 'hero', 'title'], e.target.value)}
                                          className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl"
                                          placeholder="中文标题"
                                        />
                                     </div>
                                     <div>
                                        <label className="text-sm font-bold text-gray-900 mb-2 block">副标题</label>
                                        <textarea 
                                          value={configForm.content?.en?.hero?.subtitle || ''}
                                          onChange={(e) => handleConfigChange(['content', 'en', 'hero', 'subtitle'], e.target.value)}
                                          rows={2}
                                          className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl mb-2"
                                          placeholder="English Subtitle"
                                        />
                                        <textarea 
                                          value={configForm.content?.zh?.hero?.subtitle || ''}
                                          onChange={(e) => handleConfigChange(['content', 'zh', 'hero', 'subtitle'], e.target.value)}
                                          rows={2}
                                          className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl"
                                          placeholder="中文副标题"
                                        />
                                     </div>
                                  </div>
                                </>
                              )}

                              {/* About Content */}
                              {section.id === 'about' && (
                                <>
                                  <div className="space-y-4">
                                     <label className="text-sm font-bold text-gray-900">背景图</label>
                                     <ImageUploader 
                                        images={configForm.images?.about_bg ? [configForm.images.about_bg] : []} 
                                        onChange={(imgs) => handleConfigChange(['images', 'about_bg'], imgs[0] || '')}
                                        onUpload={onUpload}
                                     />
                                  </div>
                                  <div className="grid md:grid-cols-2 gap-8">
                                     <div>
                                        <label className="text-sm font-bold text-gray-900 mb-2 block">品牌故事</label>
                                        <textarea 
                                          value={configForm.content?.en?.about?.story_desc || ''}
                                          onChange={(e) => handleConfigChange(['content', 'en', 'about', 'story_desc'], e.target.value)}
                                          rows={4}
                                          className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl mb-2"
                                          placeholder="English Story"
                                        />
                                        <textarea 
                                          value={configForm.content?.zh?.about?.story_desc || ''}
                                          onChange={(e) => handleConfigChange(['content', 'zh', 'about', 'story_desc'], e.target.value)}
                                          rows={4}
                                          className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl"
                                          placeholder="中文品牌故事"
                                        />
                                     </div>
                                     <div className="space-y-6">
                                       <div>
                                          <label className="text-sm font-bold text-gray-900 mb-2 block">核心价值观 (逗号分隔)</label>
                                          <input 
                                            value={configForm.content?.en?.about?.values_desc || ''}
                                            onChange={(e) => handleConfigChange(['content', 'en', 'about', 'values_desc'], e.target.value)}
                                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl mb-2"
                                            placeholder="Innovation, Quality..."
                                          />
                                          <input 
                                            value={configForm.content?.zh?.about?.values_desc || ''}
                                            onChange={(e) => handleConfigChange(['content', 'zh', 'about', 'values_desc'], e.target.value)}
                                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl"
                                            placeholder="创新, 品质..."
                                          />
                                       </div>
                                     </div>
                                  </div>
                                </>
                              )}

                           </div>
                        </motion.div>
                      )}
                   </AnimatePresence>
                </div>
             ))}

             <div className="flex justify-end pt-8">
               <button 
                 onClick={saveConfig}
                 className="flex items-center space-x-2 bg-blue-600 text-white px-10 py-5 rounded-full font-bold hover:bg-blue-700 shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all"
               >
                 <Save size={20} />
                 <span>保存全站配置</span>
               </button>
            </div>
          </motion.div>
        )}

        {/* SETTINGS TAB */}
        {activeTab === 'settings' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-2xl mx-auto">
            <div className="bg-white p-10 rounded-[2.5rem] border border-gray-100 shadow-2xl">
              <h3 className="text-xl font-bold flex items-center gap-2 text-gray-900 mb-8"><Settings size={20} /> 管理员设置</h3>
              
              <div className="space-y-6">
                
                {/* Supabase Config Section */}
                <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100 mb-8">
                  <h4 className="font-bold flex items-center gap-2 mb-4 text-gray-900">
                    <Database size={18} /> Supabase 数据库连接
                  </h4>
                  <p className="text-xs text-gray-500 mb-4 leading-relaxed">
                     配置 Supabase 项目连接。此设置仅保存在当前浏览器中，用于本地调试或无需重新部署即可切换环境。
                     部署到阿里云等生产环境时，可在此输入新的连接信息以覆盖默认配置。
                  </p>
                  
                  {isDbConfigCustom && (
                    <div className="mb-4 px-3 py-2 bg-yellow-50 text-yellow-800 text-xs font-bold rounded-lg border border-yellow-100 flex items-center justify-between">
                       <span>正在使用自定义配置</span>
                       <button onClick={handleResetDbConfig} className="underline hover:text-yellow-900">重置为默认</button>
                    </div>
                  )}

                  <div className="space-y-4">
                    <div>
                       <label className="block text-xs font-bold text-gray-400 mb-1">Project URL</label>
                       <input 
                         value={dbConfig.url}
                         onChange={e => setDbConfig({...dbConfig, url: e.target.value})}
                         className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm font-mono focus:border-black outline-none transition-colors"
                         placeholder="https://your-project.supabase.co"
                       />
                    </div>
                    <div>
                       <label className="block text-xs font-bold text-gray-400 mb-1">Anon Key</label>
                       <div className="relative">
                         <input 
                           type={showPassword ? "text" : "password"} 
                           value={dbConfig.key}
                           onChange={e => setDbConfig({...dbConfig, key: e.target.value})}
                           className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm font-mono focus:border-black outline-none transition-colors"
                           placeholder="eyJhbGci..."
                         />
                         <button 
                           type="button"
                           onClick={() => setShowPassword(!showPassword)}
                           className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 z-10 cursor-pointer"
                         >
                           {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                         </button>
                       </div>
                    </div>
                    <div className="flex justify-end pt-2">
                       <button 
                         onClick={handleSaveDbConfig}
                         className="px-6 py-2 bg-black text-white rounded-lg text-sm font-bold hover:bg-gray-800 transition-colors shadow-lg hover:shadow-xl"
                       >
                         更新连接
                       </button>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-blue-50 text-blue-800 rounded-2xl text-sm font-medium flex items-start gap-3 border border-blue-100">
                  <Lock className="shrink-0 mt-0.5" size={16} />
                  <p>修改管理员密码。请务必牢记，系统无自动重置功能。</p>
                </div>

                <div className="space-y-4">
                  <div>
                     <label className="block text-sm font-bold text-gray-900 mb-1">当前密码</label>
                     <div className="relative">
                       <input 
                          type={showCurrentPassword ? "text" : "password"}
                          value={passwords.current}
                          onChange={(e) => setPasswords({...passwords, current: e.target.value})}
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-black outline-none transition-all"
                          placeholder="请输入当前密码"
                       />
                       <button 
                         type="button"
                         onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                         className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 z-10 cursor-pointer"
                       >
                         {showCurrentPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                       </button>
                     </div>
                     <p className="text-xs text-gray-400 mt-2 pl-1 flex items-center gap-1">
                       <Lock size={12} /> 出于安全保护，无法自动显示当前密码，请手动输入以验证身份。
                     </p>
                  </div>

                  <div>
                     <label className="block text-sm font-bold text-gray-900 mb-1">新密码</label>
                     <div className="relative">
                       <input 
                          type={showPassword ? "text" : "password"}
                          value={passwords.new}
                          onChange={(e) => setPasswords({...passwords, new: e.target.value})}
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-black outline-none transition-all"
                          placeholder="请输入新密码（至少6位）"
                       />
                       <button 
                         type="button"
                         onClick={() => setShowPassword(!showPassword)}
                         className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 z-10 cursor-pointer"
                       >
                         {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                       </button>
                     </div>
                  </div>

                  <div>
                     <label className="block text-sm font-bold text-gray-900 mb-1">确认密码</label>
                     <input 
                        type={showPassword ? "text" : "password"}
                        value={passwords.confirm}
                        onChange={(e) => setPasswords({...passwords, confirm: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-black outline-none transition-all"
                        placeholder="请再次输入新密码"
                     />
                  </div>
                </div>

                <div className="pt-8 border-t border-gray-100 flex justify-end">
                  <button 
                    onClick={handleSavePassword}
                    disabled={isPasswordLoading}
                    className="bg-black text-white px-10 py-4 rounded-full font-bold hover:bg-gray-800 transition-all shadow-lg hover:shadow-xl flex items-center gap-2 disabled:opacity-50"
                  >
                    {isPasswordLoading ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                    <span>更新密码</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}

      </div>

      {showProductModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-[2.5rem] w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl"
          >
            <div className="px-10 py-8 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-white/90 backdrop-blur z-10">
              <h2 className="text-2xl font-black">{editingProduct?.id ? "编辑产品" : "添加产品"}</h2>
              <button onClick={() => setShowProductModal(false)} className="p-3 hover:bg-gray-100 rounded-full transition-colors">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={onProductSave} className="p-10 space-y-10">
               <input type="hidden" name="id" value={editingProduct?.id || ''} />
               <input type="hidden" name="imagesJSON" value={JSON.stringify(editingImages)} />
               
               {/* Grid Layout for Form */}
               <div className="grid md:grid-cols-2 gap-10">
                  {/* Left Column: Images & Status */}
                  <div className="space-y-8">
                     <div>
                       <label className="block text-sm font-bold text-gray-900 mb-4">产品图片 (支持多图拖拽排序)</label>
                       <ImageUploader 
                          images={editingImages} 
                          onChange={setEditingImages} onUpload={onUpload}
                       />
                     </div>
                     
                     <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 space-y-4">
                        <label className="block text-sm font-bold text-gray-900">发布状态</label>
                        <div className="flex gap-4">
                           <label className="flex-1 cursor-pointer">
                              <input 
                                type="radio" 
                                name="status" 
                                value="online" 
                                defaultChecked={editingProduct?.status === 'online' || !editingProduct?.id} 
                                className="peer sr-only"
                              />
                              <div className="text-center py-3 rounded-xl border-2 border-transparent bg-white text-gray-500 peer-checked:border-green-500 peer-checked:text-green-600 peer-checked:bg-green-50 transition-all font-bold">
                                上架
                              </div>
                           </label>
                           <label className="flex-1 cursor-pointer">
                              <input 
                                type="radio" 
                                name="status" 
                                value="offline" 
                                defaultChecked={editingProduct?.status === 'offline'} 
                                className="peer sr-only"
                              />
                              <div className="text-center py-3 rounded-xl border-2 border-transparent bg-white text-gray-500 peer-checked:border-gray-500 peer-checked:text-gray-900 peer-checked:bg-gray-200 transition-all font-bold">
                                下架
                              </div>
                           </label>
                        </div>
                     </div>

                     <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 flex items-center justify-between">
                        <label className="text-sm font-bold text-gray-900 cursor-pointer" htmlFor="isBestSeller">
                           设为热销产品 (Best Seller)
                        </label>
                        <input 
                           type="checkbox" 
                           id="isBestSeller"
                           name="isBestSeller" 
                           defaultChecked={editingProduct?.tags?.includes('best_seller')}
                           className="w-6 h-6 rounded-md border-gray-300 text-black focus:ring-black" 
                        />
                     </div>
                  </div>

                  {/* Right Column: Details */}
                  <div className="space-y-6">
                     <div className="grid grid-cols-2 gap-4">
                       <div>
                         <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">产品名称 (英文)</label>
                         <input name="name_en" defaultValue={editingProduct?.name_en} required className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black outline-none font-bold" />
                       </div>
                       <div>
                         <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">产品名称 (中文)</label>
                         <input name="name_zh" defaultValue={editingProduct?.name_zh} required className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black outline-none font-bold" />
                       </div>
                     </div>

                     <div className="grid grid-cols-2 gap-4">
                       <div>
                         <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">价格 (美元)</label>
                         <input name="price" type="number" defaultValue={editingProduct?.price} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black outline-none font-bold" />
                       </div>
                       <div>
                         <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">产品分类</label>
                         <select name="category" defaultValue={editingProduct?.category} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black outline-none font-bold bg-white">
                           {(configForm?.categories || INITIAL_CATEGORIES).map((cat: any) => (
                             <option key={cat.key} value={cat.key}>{cat.en} / {cat.zh}</option>
                           ))}
                         </select>
                       </div>
                     </div>

                     <div>
                       <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">产品描述 (英文)</label>
                       <textarea name="description_en" rows={4} defaultValue={editingProduct?.description_en} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black outline-none text-sm resize-none" />
                     </div>

                     <div>
                       <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">产品描述 (中文)</label>
                       <textarea name="description_zh" rows={4} defaultValue={editingProduct?.description_zh} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black outline-none text-sm resize-none" />
                     </div>
                  </div>
               </div>

               <div className="pt-8 border-t border-gray-100 flex justify-end gap-4">
                  <button 
                    type="button" 
                    onClick={() => setShowProductModal(false)}
                    className="px-8 py-4 rounded-full font-bold text-gray-500 hover:bg-gray-100 transition-colors"
                  >
                    取消
                  </button>
                  <button 
                    type="submit"
                    className="px-10 py-4 bg-black text-white rounded-full font-bold hover:bg-gray-800 shadow-xl transition-all hover:-translate-y-1"
                  >
                    {editingProduct?.id ? '保存更新' : '确认添加'}
                  </button>
               </div>
            </form>
          </motion.div>
        </div>
      )}
    </DndProvider>
  );
};