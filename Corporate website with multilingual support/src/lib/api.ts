import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey as defaultAnonKey } from '../utils/supabase/info';

// --- Dynamic Configuration ---
const STORAGE_KEY_URL = 'mamba_sb_url';
const STORAGE_KEY_KEY = 'mamba_sb_key';

const getStoredConfig = () => {
  if (typeof window === 'undefined') return { url: null, key: null };
  return {
    url: localStorage.getItem(STORAGE_KEY_URL),
    key: localStorage.getItem(STORAGE_KEY_KEY)
  };
};

const { url: storedUrl, key: storedKey } = getStoredConfig();

// Effective Configuration
// If no stored URL, build default from projectId. 
// If stored URL exists, use it directly.
const projectUrl = storedUrl || `https://${projectId}.supabase.co`;
const anonKey = storedKey || defaultAnonKey;

// Base URL for Edge Functions
// We assume the function name remains constant even if project changes, 
// or the user must ensure the target project has this function.
const FUNCTION_NAME = 'make-server-9f38635b'; 
const BASE_URL = `${projectUrl}/functions/v1/${FUNCTION_NAME}`;

// --- Client Initialization ---
export const supabase = createClient(projectUrl, anonKey);

// --- Helper for updating config ---
export const updateSupabaseConfig = (newUrl: string, newKey: string) => {
  if (!newUrl || !newKey) return;
  localStorage.setItem(STORAGE_KEY_URL, newUrl);
  localStorage.setItem(STORAGE_KEY_KEY, newKey);
  window.location.reload();
};

export const resetSupabaseConfig = () => {
  localStorage.removeItem(STORAGE_KEY_URL);
  localStorage.removeItem(STORAGE_KEY_KEY);
  window.location.reload();
};

export const getCurrentConfig = () => ({
  url: projectUrl,
  key: anonKey,
  isCustom: !!storedUrl
});

// --- API Implementation ---
const getHeaders = (token?: string) => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    // Always include Authorization. If user token provided, use it; otherwise use Anon key.
    'Authorization': `Bearer ${token || anonKey}`
  };
  return headers;
};

export const api = {
  async getConfig() {
    try {
      // Use Anon Key for public read
      const res = await fetch(`${BASE_URL}/config`, {
        headers: {
          'Authorization': `Bearer ${anonKey}`
        }
      });
      
      if (!res.ok) {
        console.warn(`Config fetch failed with status ${res.status}. Using defaults.`);
        return {}; 
      }
      return res.json();
    } catch (e) {
      console.warn("Config fetch network error. Using defaults.", e);
      return {};
    }
  },

  async saveConfig(config: any) {
    const { data: { session } } = await supabase.auth.getSession();
    const token = session?.access_token;
    if (!token) throw new Error('Unauthorized');

    const res = await fetch(`${BASE_URL}/config`, {
      method: 'POST',
      headers: getHeaders(token),
      body: JSON.stringify(config)
    });
    if (!res.ok) {
       const text = await res.text();
       throw new Error(`Failed to save config: ${text}`);
    }
    return res.json();
  },

  async getProducts() {
    try {
      // Use Anon Key for public read
      const res = await fetch(`${BASE_URL}/products`, {
        headers: {
          'Authorization': `Bearer ${anonKey}`
        }
      });
      if (!res.ok) return [];
      return res.json();
    } catch (e) {
      console.warn("Products fetch failed", e);
      return [];
    }
  },

  async saveProduct(product: any) {
    const { data: { session } } = await supabase.auth.getSession();
    const token = session?.access_token;
    if (!token) throw new Error('Unauthorized');

    const res = await fetch(`${BASE_URL}/products`, {
      method: 'POST',
      headers: getHeaders(token),
      body: JSON.stringify(product)
    });
    if (!res.ok) {
       const text = await res.text();
       throw new Error(`Failed to save product: ${text}`);
    }
    return res.json();
  },

  async deleteProduct(id: string) {
    const { data: { session } } = await supabase.auth.getSession();
    const token = session?.access_token;
    if (!token) throw new Error('Unauthorized');

    const res = await fetch(`${BASE_URL}/products/${id}`, {
      method: 'DELETE',
      headers: getHeaders(token)
    });
    if (!res.ok) throw new Error('Failed to delete product');
    return res.json();
  },

  async uploadFile(file: File) {
    const { data: { session } } = await supabase.auth.getSession();
    const token = session?.access_token;
    if (!token) throw new Error('Unauthorized');

    const formData = new FormData();
    formData.append('file', file);

    const res = await fetch(`${BASE_URL}/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });
    
    if (!res.ok) {
       const err = await res.json();
       throw new Error(err.error || 'Upload failed');
    }
    return res.json();
  },
  
  async signup(email: string, pass: string) {
     const res = await fetch(`${BASE_URL}/signup`, {
       method: 'POST',
       headers: { 
         'Content-Type': 'application/json',
         'Authorization': `Bearer ${anonKey}` 
       },
       body: JSON.stringify({ email, password: pass })
     });
     return res.json();
  }
};
