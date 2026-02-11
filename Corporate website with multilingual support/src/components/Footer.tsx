import React from "react";
import {
  Twitter,
  Instagram,
  Facebook,
  Linkedin,
  Youtube,
  ArrowUpRight,
} from "lucide-react";
import { CATEGORY_KEYS } from "../lib/data";

interface FooterProps {
  lang: "en" | "zh";
  setView: (view: string) => void;
  setCategory: (cat: string) => void;
  content: any;
  images?: any;
  categories?: any[];
  socials?: any;
}

export const Footer: React.FC<FooterProps> = ({
  lang,
  setView,
  setCategory,
  content,
  images,
  categories,
  socials,
}) => {
  const t = content;

  // Helper to get category label safely
  const getCategoryLabel = (key: string) => {
    // In Footer we only have access to t (content)
    // But categories are now dynamic.
    // We should pass "categories" list to Footer or make Footer smarter.
    // For now, let's assume content.categories is empty and we rely on the list passed from parent if possible,
    // OR we access the global siteConfig if we had context.
    // But here we are inside Footer component.
    // Let's change Footer to accept categories prop.
    return key;
  };

  return (
    <footer className="bg-black text-white pt-32 pb-12 border-t border-gray-900">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-12 gap-12 mb-24">
          {/* Brand Column */}
          <div className="md:col-span-4 pr-12">
            <div className="flex items-center space-x-2 mb-8">
              {images?.logo ? (
                <img
                  src={images.logo}
                  alt="Logo"
                  className="h-10 w-auto object-contain"
                />
              ) : (
                <>
                  <div className="w-10 h-10 bg-white text-black rounded-lg flex items-center justify-center font-black text-xl">
                    {(t.brand || "M").charAt(0)}
                  </div>
                  <span className="text-3xl font-black tracking-tighter uppercase">
                    {t.brand || "Mamba"}
                  </span>
                </>
              )}
            </div>
            <p className="text-2xl font-bold text-white mb-8 leading-tight">
              {t.footer?.slogan}
            </p>
            <div className="flex space-x-4">
              {socials?.twitter && (
                <a
                  href={socials.twitter}
                  target="_blank"
                  rel="noreferrer"
                  className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white hover:text-black transition-all"
                >
                  <Twitter size={18} />
                </a>
              )}
              {socials?.instagram && (
                <a
                  href={socials.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white hover:text-black transition-all"
                >
                  <Instagram size={18} />
                </a>
              )}
              {socials?.facebook && (
                <a
                  href={socials.facebook}
                  target="_blank"
                  rel="noreferrer"
                  className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white hover:text-black transition-all"
                >
                  <Facebook size={18} />
                </a>
              )}
              {!socials?.twitter &&
                !socials?.instagram &&
                !socials?.facebook && (
                  <span className="text-white/60 text-sm">
                    No social links configured
                  </span>
                )}
            </div>
          </div>

          {/* Links Columns */}
          <div className="md:col-span-2 md:col-start-6">
            <h4 className="font-bold mb-8 text-white uppercase tracking-widest text-xs">
              {lang === "zh" ? "产品分类" : "Categories"}
            </h4>
            <ul className="space-y-4 text-sm font-medium text-white/80">
              {(categories || []).map((cat: any) => (
                <li key={cat.key}>
                  <button
                    onClick={() => {
                      setCategory(cat.key);
                      setView("products");
                    }}
                    className="hover:text-white transition-colors flex items-center group"
                  >
                    {lang === "en" ? cat.en : cat.zh}
                    <ArrowUpRight
                      size={12}
                      className="ml-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <h4 className="font-bold mb-8 text-white uppercase tracking-widest text-xs">
              Company
            </h4>
            <ul className="space-y-4 text-sm font-medium text-white/80">
              {t.footer?.links?.map(
                (link: string, idx: number) => (
                  <li key={idx}>
                    <a
                      href="#"
                      className="hover:text-white transition-colors"
                    >
                      {link}
                    </a>
                  </li>
                ),
              )}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h4 className="font-bold mb-8 text-white uppercase tracking-widest text-xs">
              Contact
            </h4>
            <div className="space-y-6 text-sm text-white/80">
              {socials?.email && (
                <div>
                  <p className="text-white font-bold mb-1">
                    Email Support
                  </p>
                  <a
                    href={`mailto:${socials.email}`}
                    className="hover:text-white transition-colors"
                  >
                    {socials.email}
                  </a>
                </div>
              )}
              <div>
                <p className="text-white font-bold mb-1">
                  Headquarters
                </p>
                <p>DongGuan, Guangdong, CN</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-12 border-t border-gray-900 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-xs text-white/60 font-bold tracking-wide uppercase">
            {t.footer?.copyright}
          </p>
          <div className="flex items-center space-x-2 text-xs font-bold text-white/80">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            <span>All Systems Operational</span>
          </div>
        </div>
      </div>
    </footer>
  );
};