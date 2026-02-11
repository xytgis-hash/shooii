import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "jsr:@supabase/supabase-js@2.49.8";
import * as kv from "./kv_store.tsx";

const app = new Hono();
const BASE_PATH = "/make-server-9f38635b";

app.use('*', logger(console.log));
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Safely create Supabase client
const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

const supabase = createClient(supabaseUrl, supabaseKey);

// Auth Helper
const getUser = async (c: any) => {
  const authHeader = c.req.header('Authorization');
  if (!authHeader) return null;
  const token = authHeader.split(' ')[1];
  const { data: { user }, error } = await supabase.auth.getUser(token);
  return user;
};

// --- Config Routes ---

app.get(`${BASE_PATH}/config`, async (c) => {
  try {
    const config = await kv.get("site_config");
    // Return empty object if config is null to prevent frontend errors
    return c.json(config || {});
  } catch (e: any) {
    console.error("Failed to fetch config from KV:", e);
    // Return empty object on error so frontend falls back to defaults
    return c.json({}); 
  }
});

app.post(`${BASE_PATH}/config`, async (c) => {
  const user = await getUser(c);
  if (!user) return c.json({ error: "Unauthorized" }, 401);
  try {
    const body = await c.req.json();
    await kv.set("site_config", body);
    return c.json({ success: true });
  } catch (e: any) {
    console.error("Failed to save config:", e);
    return c.json({ error: e.message }, 500);
  }
});

// --- Product Routes ---

app.get(`${BASE_PATH}/products`, async (c) => {
  try {
    const products = await kv.getByPrefix("product:");
    return c.json(products);
  } catch (e: any) {
    console.error("Failed to fetch products:", e);
    // Return empty array on error
    return c.json([]); 
  }
});

app.post(`${BASE_PATH}/products`, async (c) => {
  const user = await getUser(c);
  if (!user) return c.json({ error: "Unauthorized" }, 401);
  try {
    const body = await c.req.json();
    if (!body.id) return c.json({ error: "Product ID required" }, 400);
    await kv.set(`product:${body.id}`, body);
    return c.json({ success: true });
  } catch (e: any) {
    console.error("Failed to save product:", e);
    return c.json({ error: e.message }, 500);
  }
});

app.delete(`${BASE_PATH}/products/:id`, async (c) => {
  const user = await getUser(c);
  if (!user) return c.json({ error: "Unauthorized" }, 401);
  try {
    const id = c.req.param("id");
    await kv.del(`product:${id}`);
    return c.json({ success: true });
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  }
});

// --- Auth Route ---
app.post(`${BASE_PATH}/signup`, async (c) => {
  try {
    const { email, password } = await c.req.json();
    
    // Validate inputs
    if (!email || !password) {
      return c.json({ error: "Email and password are required" }, 400);
    }

    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true
    });
    
    if (error) {
      console.error("Signup error:", error);
      return c.json({ error: error.message }, 400);
    }
    
    return c.json(data);
  } catch (e: any) {
    console.error("Signup exception:", e);
    return c.json({ error: e.message }, 500);
  }
});

// --- Storage Route ---
app.post(`${BASE_PATH}/upload`, async (c) => {
  const user = await getUser(c);
  if (!user) return c.json({ error: "Unauthorized" }, 401);
  
  try {
    const body = await c.req.parseBody();
    const file = body['file'];
    
    if (file instanceof File) {
      // Ensure bucket exists
      const bucketName = 'mamba-assets';
      const { data: buckets } = await supabase.storage.listBuckets();
      if (!buckets?.find(b => b.name === bucketName)) {
        await supabase.storage.createBucket(bucketName, { public: true });
      }

      const fileName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
      const { data, error } = await supabase.storage
        .from(bucketName)
        .upload(fileName, file, {
          contentType: file.type,
          upsert: true
        });
        
      if (error) {
        console.error("Storage upload error:", error);
        return c.json({ error: error.message }, 500);
      }
      
      const { data: { publicUrl } } = supabase.storage
        .from(bucketName)
        .getPublicUrl(fileName);
        
      return c.json({ url: publicUrl });
    }
    return c.json({ error: "No file uploaded" }, 400);
  } catch (e: any) {
    console.error("Upload exception:", e);
    return c.json({ error: e.message }, 500);
  }
});

// Health check
app.get(`${BASE_PATH}/health`, (c) => c.json({ status: "ok" }));

Deno.serve(app.fetch);