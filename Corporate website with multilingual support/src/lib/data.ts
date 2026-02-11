import { 
  Speaker, 
  Music, 
  Headphones, 
  Zap, 
  Package,
  ShieldCheck,
  Battery,
  CloudRain,
  Wifi
} from 'lucide-react';

import logoImg from "figma:asset/decbf9151dc684cc0a9cac5c26dd36a1d37450ba.png";

export const DEFAULT_IMAGES = {
  logo: logoImg,
  hero_bg: "https://images.unsplash.com/photo-1608157711253-4f9f256c63a6?auto=format&fit=crop&q=80&w=2500",
  about_bg: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?q=80&w=2670&auto=format&fit=crop"
};

// Initial Categories Configuration
export const INITIAL_CATEGORIES = [
  { key: 'cat_desktop', en: 'Desktop', zh: '桌面音箱' },
  { key: 'cat_karaoke', en: 'Karaoke', zh: 'K歌音箱' },
  { key: 'cat_outdoor', en: 'Outdoor', zh: '户外便携' },
  { key: 'cat_soundbar', en: 'Home Cinema', zh: '家庭影院' },
  { key: 'cat_white_noise', en: 'Sleep Aid', zh: '助眠音箱' }
];

export const translations = {
  zh: {
    brand: "Mamba Pro",
    nav: {
      home: "首页",
      products: "产品系列",
      technology: "核心科技",
      about: "关于我们",
      admin: "企业后台"
    },
    hero: {
      title: "听见非凡",
      subtitle: "融合顶尖声学科技与极简美学，为您重新定义听觉体验。",
      cta_primary: "探索新品",
      cta_secondary: "了解科技"
    },
    about: {
      title: "关于 Mamba Audio",
      subtitle: "自2010年成立以来，我们始终致力于将最纯粹的声音带给世界。",
      story_title: "品牌故事",
      story_desc: "Mamba Audio 诞生于一群声学工程师和设计师对完美音质的共同执念。我们相信，优秀的音频设备不仅是技术的堆叠，更是艺术的表达。从深圳的第一个实验室到如今遍布全球的研发中心，我们始终坚持自主创新，不断突破声学边界。",
      mission_title: "我们的使命",
      mission_desc: "用声音连接世界，让每个人都能享受到高保真音质带来的感动。",
      values_title: "核心价值观",
      values_desc: "极致、创新、纯粹、共鸣",
      stats: [
        { label: "年成立", value: "2010" },
        { label: "国家/地区", value: "50+" },
        { label: "专利技术", value: "200+" },
        { label: "全球用户", value: "5M+" }
      ]
    },
    features: {
      title: "声学黑科技",
      subtitle: "每一款 Mamba Pro 产品都凝聚了我们对极致音质的执着追求。",
      bass_title: "BassPulse™ 低音增强",
      bass_desc: "实时分析并强化低频，带来震撼心灵的深邃低音。",
      battery_title: "24h 全天候续航",
      battery_desc: "高密度电池技术，让音乐从清晨陪伴至深夜。",
      waterproof_title: "IPX7 级防水",
      waterproof_desc: "无惧雨水汗水，泳池派对或户外探险的最佳拍档。",
      connect_title: "PartySync™ 互联",
      connect_desc: "一键连接 100+ 台音箱，打造360度沉浸式声场。"
    },
    newsletter: {
      title: "订阅 Mamba Insider",
      desc: "第一时间获取新品发布、独家优惠及声学资讯。",
      placeholder: "您的电子邮箱",
      button: "立即订阅",
      disclaimer: "订阅即表示您同意我们的隐私政策。"
    },
    products: {
      title: "全系产品",
      filter_all: "全部",
      view_details: "查看详情",
      new_arrival: "新品上市",
      best_seller: "热销爆款"
    },
    footer: {
      slogan: "为未来而声。",
      copyright: "© 2024 Mamba Audio Co., Ltd. 保留所有权利。",
      links: ["关于我们", "招贤纳士", "隐私政策", "服务条款", "联系我们"]
    },
    admin: {
      login_title: "企业管理后台",
      login_desc: "请输入授权密钥以访问系统",
      dashboard: "运营仪表盘"
    },
    categories: {}
  },
  en: {
    brand: "Mamba Pro",
    nav: {
      home: "Home",
      products: "Products",
      technology: "Technology",
      about: "About Us",
      admin: "Admin"
    },
    hero: {
      title: "Hear the Extraordinary",
      subtitle: "Redefining audio experiences with cutting-edge acoustics and minimalist aesthetics.",
      cta_primary: "Explore Products",
      cta_secondary: "Our Technology"
    },
    about: {
      title: "About Mamba Audio",
      subtitle: "Since 2010, we have been dedicated to bringing the purest sound to the world.",
      story_title: "Brand Story",
      story_desc: "Mamba Audio was born from a shared obsession for perfect sound quality among a group of acoustic engineers and designers. We believe that excellent audio equipment is not just a stack of technology, but an expression of art. From our first lab in Shenzhen to R&D centers globally, we persist in independent innovation and pushing acoustic boundaries.",
      mission_title: "Our Mission",
      mission_desc: "Connecting the world through sound, allowing everyone to be moved by high-fidelity audio.",
      values_title: "Core Values",
      values_desc: "Excellence, Innovation, Purity, Resonance",
      stats: [
        { label: "Founded", value: "2010" },
        { label: "Countries", value: "50+" },
        { label: "Patents", value: "200+" },
        { label: "Users", value: "5M+" }
      ]
    },
    features: {
      title: "Audio Innovation",
      subtitle: "Every Mamba Pro product embodies our relentless pursuit of sonic perfection.",
      bass_title: "BassPulse™ Technology",
      bass_desc: "Real-time analysis and enhancement for deep, heart-pounding bass.",
      battery_title: "24h Playtime",
      battery_desc: "High-density battery tech keeps the music going from dawn to dusk.",
      waterproof_title: "IPX7 Waterproof",
      waterproof_desc: "Fear no water. The perfect companion for pool parties and adventures.",
      connect_title: "PartySync™",
      connect_desc: "Link 100+ speakers instantly for an immersive 360° soundstage."
    },
    newsletter: {
      title: "Join Mamba Insider",
      desc: "Be the first to know about new drops, exclusive offers, and audio news.",
      placeholder: "Your email address",
      button: "Subscribe",
      disclaimer: "By subscribing, you agree to our Privacy Policy."
    },
    products: {
      title: "Our Collection",
      filter_all: "All Products",
      view_details: "View Details",
      new_arrival: "New Arrival",
      best_seller: "Best Seller"
    },
    footer: {
      slogan: "Sound for the Future.",
      copyright: "© 2024 Mamba Audio Co., Ltd. All Rights Reserved.",
      links: ["About Us", "Careers", "Privacy Policy", "Terms of Service", "Contact Us"]
    },
    admin: {
      login_title: "Enterprise Portal",
      login_desc: "Enter authorization key to access system",
      dashboard: "Dashboard"
    },
    categories: {}
  }
};

export const INITIAL_PRODUCTS = [
  {
    id: '1',
    name_en: "Mamba M18 Gaming Soundbar",
    name_zh: "Mamba M18 电竞条形音箱",
    category: "cat_soundbar",
    description_en: "Dynamic RGB lighting with crystal clear stereo sound. Perfect for immersive gaming.",
    description_zh: "炫彩RGB灯效，提供清澈的立体声音效体验，专为沉浸式游戏打造。",
    imageUrl: "https://images.unsplash.com/photo-1758945314651-05121c4083c2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBzb3VuZGJhciUyMGludGVyaW9yJTIwZGVzaWdufGVufDF8fHx8MTc2OTk5OTk2M3ww&ixlib=rb-4.1.0&q=80&w=1080",
    images: ["https://images.unsplash.com/photo-1758945314651-05121c4083c2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBzb3VuZGJhciUyMGludGVyaW9yJTIwZGVzaWdufGVufDF8fHx8MTc2OTk5OTk2M3ww&ixlib=rb-4.1.0&q=80&w=1080"],
    status: "online",
    tags: ["new_arrival"],
    price: 199,
    createdAt: Date.now()
  },
  {
    id: '2',
    name_en: "StormBox Blast Portable",
    name_zh: "风暴盒子户外音箱",
    category: "cat_outdoor",
    description_en: "Rugged, waterproof, and powerful. The ultimate companion for your outdoor adventures.",
    description_zh: "坚固耐用，IPX7防水，强劲低音。您户外探险的终极伴侣。",
    imageUrl: "https://images.unsplash.com/photo-1758996543028-a84902b022cb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwb3J0YWJsZSUyMGJsdWV0b290aCUyMHNwZWFrZXIlMjBvdXRkb29yfGVufDF8fHx8MTc2OTk5OTk2NHww&ixlib=rb-4.1.0&q=80&w=1080",
    images: ["https://images.unsplash.com/photo-1758996543028-a84902b022cb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwb3J0YWJsZSUyMGJsdWV0b290aCUyMHNwZWFrZXIlMjBvdXRkb29yfGVufDF8fHx8MTc2OTk5OTk2NHww&ixlib=rb-4.1.0&q=80&w=1080"],
    status: "online",
    tags: ["best_seller"],
    price: 149,
    createdAt: Date.now() - 100000
  },
  {
    id: '3',
    name_en: "PartyRocker Karaoke System",
    name_zh: "派对摇滚卡拉OK系统",
    category: "cat_karaoke",
    description_en: "Built-in light show and dual microphone inputs. Turn any room into a stage.",
    description_zh: "内置灯光秀和双麦克风输入。瞬间将任何房间变成舞台。",
    imageUrl: "https://images.unsplash.com/photo-1651507015065-dd943b8e3491?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwYXJ0eSUyMGthcmFva2UlMjBzcGVha2VyJTIwbmVvbnxlbnwxfHx8fDE3Njk5OTk5NjN8MA&ixlib=rb-4.1.0&q=80&w=1080",
    images: ["https://images.unsplash.com/photo-1651507015065-dd943b8e3491?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwYXJ0eSUyMGthcmFva2UlMjBzcGVha2VyJTIwbmVvbnxlbnwxfHx8fDE3Njk5OTk5NjN8MA&ixlib=rb-4.1.0&q=80&w=1080"],
    status: "online",
    tags: [],
    price: 299,
    createdAt: Date.now() - 200000
  },
  {
    id: '4',
    name_en: "ZenSleep White Noise Machine",
    name_zh: "ZenSleep 白噪音助眠仪",
    category: "cat_white_noise",
    description_en: "30 natural sounds and ambient lights to help you sleep better and focus more.",
    description_zh: "30种自然音效和环境灯光，助您拥有更好睡眠和专注力。",
    imageUrl: "https://images.unsplash.com/photo-1697055656373-720a6a0e9b4c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3aGl0ZSUyMG5vaXNlJTIwc2xlZXAlMjBtYWNoaW5lJTIwbWluaW1hbGlzdHxlbnwxfHx8fDE3Njk5OTk5NjN8MA&ixlib=rb-4.1.0&q=80&w=1080",
    images: ["https://images.unsplash.com/photo-1697055656373-720a6a0e9b4c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3aGl0ZSUyMG5vaXNlJTIwc2xlZXAlMjBtYWNoaW5lJTIwbWluaW1hbGlzdHxlbnwxfHx8fDE3Njk5OTk5NjN8MA&ixlib=rb-4.1.0&q=80&w=1080"],
    status: "online",
    tags: [],
    price: 89,
    createdAt: Date.now() - 300000
  },
  {
    id: '5',
    name_en: "ProDesk Studio Monitors",
    name_zh: "ProDesk 桌面监听音箱",
    category: "cat_desktop",
    description_en: "Studio-grade audio for content creators and audiophiles. Accurate and punchy.",
    description_zh: "专为内容创作者和发烧友打造的工作室级音质。精准且有力。",
    imageUrl: "https://images.unsplash.com/photo-1638493880865-8b187fb28415?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkZXNrdG9wJTIwc3BlYWtlcnN8ZW58MXx8fHwxNzY5OTk5OTYzfDA&ixlib=rb-4.1.0&q=80&w=1080",
    images: ["https://images.unsplash.com/photo-1638493880865-8b187fb28415?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkZXNrdG9wJTIwc3BlYWtlcnN8ZW58MXx8fHwxNzY5OTk5OTYzfDA&ixlib=rb-4.1.0&q=80&w=1080"],
    status: "online",
    tags: ["best_seller"],
    price: 249,
    createdAt: Date.now() - 400000
  }
];

export const FEATURES = [
  {
    key: 'bass',
    icon: Speaker,
    image: "https://images.unsplash.com/photo-1759771963975-8a4885446f1f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhdWRpbyUyMHNvdW5kJTIwd2F2ZSUyMGFic3RyYWN0JTIwdGVjaG5vbG9neSUyMGRhcmslMjBiYWNrZ3JvdW5kfGVufDF8fHx8MTc3MDAwMDc0MXww&ixlib=rb-4.1.0&q=80&w=1080"
  },
  {
    key: 'battery',
    icon: Battery,
    image: "https://images.unsplash.com/photo-1695128861516-d9b48461c04c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxncm91cCUyMG9mJTIwZnJpZW5kcyUyMGRhbmNpbmclMjBwYXJ0eSUyMHJvb2Z0b3AlMjBuaWdodHxlbnwxfHx8fDE3NzAwMDA3NDF8MA&ixlib=rb-4.1.0&q=80&w=1080"
  },
  {
    key: 'waterproof',
    icon: CloudRain,
    image: "https://images.unsplash.com/photo-1592430571922-763fca445247?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3YXRlcnByb29mJTIwc3BlYWtlciUyMHdhdGVyJTIwc3BsYXNoJTIwbWFjcm98ZW58MXx8fHwxNzcwMDAwNzQxfDA&ixlib=rb-4.1.0&q=80&w=1080"
  },
  {
    key: 'connect',
    icon: Wifi,
    image: "https://images.unsplash.com/photo-1767963758785-b9def36c13e3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBtaW5pbWFsaXN0JTIwbGl2aW5nJTIwcm9vbSUyMHdpdGglMjBhdWRpbyUyMGVxdWlwbWVudHxlbnwxfHx8fDE3NzAwMDA3NDF8MA&ixlib=rb-4.1.0&q=80&w=1080"
  }
];
