import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import fs from "node:fs";
import os from "node:os";
import { hashPassword } from "./auth";
import {
  DEFAULT_SETTINGS,
  SEED_BLOG_POSTS,
  SEED_FAQS,
  SEED_INDUSTRIES,
  SEED_PORTFOLIO,
  SEED_SERVICES,
} from "./seed-data";
import type {
  BlogPost,
  ContactMessage,
  FaqItem,
  IndustryItem,
  PortfolioItem,
  QuoteRequest,
  ServiceItem,
  SiteSettings,
  TestimonialItem,
} from "./types";

const globalForDb = globalThis as unknown as {
  __allaqtaDb?: DatabaseSync;
};

function resolveWritableDataDir(): string {
  const preferred = process.env.DATABASE_DIR
    ? path.resolve(process.env.DATABASE_DIR)
    : path.join(process.cwd(), "data");
  try {
    if (!fs.existsSync(preferred)) {
      fs.mkdirSync(preferred, { recursive: true });
    }
    fs.accessSync(preferred, fs.constants.W_OK);
    return preferred;
  } catch {
    const fallback = path.join(os.tmpdir(), "al-laqta-data");
    if (!fs.existsSync(fallback)) {
      fs.mkdirSync(fallback, { recursive: true });
    }
    return fallback;
  }
}

function initDb(): DatabaseSync {
  const dataDir = resolveWritableDataDir();
  const dbPath = path.join(dataDir, "al-laqta.db");
  const db = new DatabaseSync(dbPath);

  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      short_desc TEXT NOT NULL,
      mega_subtitle TEXT NOT NULL DEFAULT '',
      hero_title TEXT NOT NULL,
      hero_desc TEXT NOT NULL,
      icon TEXT NOT NULL DEFAULT 'storefront',
      image_url TEXT NOT NULL DEFAULT '',
      variations_json TEXT NOT NULL DEFAULT '[]',
      tags_json TEXT NOT NULL DEFAULT '[]',
      benefits_json TEXT NOT NULL DEFAULT '[]',
      faqs_json TEXT NOT NULL DEFAULT '[]',
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS portfolio_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      category_label TEXT NOT NULL,
      summary TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      materials TEXT NOT NULL DEFAULT '',
      lighting TEXT NOT NULL DEFAULT '',
      location TEXT NOT NULL DEFAULT 'جدة، السعودية',
      image_url TEXT NOT NULL,
      gallery_json TEXT NOT NULL DEFAULT '[]',
      col_span TEXT NOT NULL DEFAULT 'md:col-span-4',
      is_featured INTEGER NOT NULL DEFAULT 1,
      is_demo INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS blog_posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      excerpt TEXT NOT NULL,
      content TEXT NOT NULL,
      image_url TEXT NOT NULL DEFAULT '/images/blog-shop-sign.jpg',
      is_published INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS quote_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      company_name TEXT NOT NULL DEFAULT '',
      phone TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      service_type TEXT NOT NULL,
      business_type TEXT NOT NULL DEFAULT '',
      location TEXT NOT NULL,
      dimensions TEXT NOT NULL DEFAULT '',
      budget TEXT NOT NULL DEFAULT '',
      details TEXT NOT NULL DEFAULT '',
      site_photos_json TEXT NOT NULL DEFAULT '[]',
      design_files_json TEXT NOT NULL DEFAULT '[]',
      source TEXT NOT NULL DEFAULT 'quick_quote',
      status TEXT NOT NULL DEFAULT 'new',
      admin_notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'unread',
      admin_notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS faqs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question TEXT NOT NULL,
      answer TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS testimonials (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      client_name TEXT NOT NULL,
      business_name TEXT NOT NULL DEFAULT '',
      rating INTEGER NOT NULL DEFAULT 5,
      content TEXT NOT NULL,
      source TEXT NOT NULL DEFAULT 'google_maps',
      is_published INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS industries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      icon TEXT NOT NULL DEFAULT 'store',
      image_url TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1
    );
  `);

  // Safe migration for existing databases
  const safeAlters = [
    "ALTER TABLE industries ADD COLUMN image_url TEXT NOT NULL DEFAULT ''",
    "ALTER TABLE contact_messages ADD COLUMN subject TEXT NOT NULL DEFAULT 'استفسار عام'",
    "ALTER TABLE contact_messages ADD COLUMN preferred_contact TEXT NOT NULL DEFAULT 'whatsapp'",
    "ALTER TABLE contact_messages ADD COLUMN district TEXT NOT NULL DEFAULT ''",
    "ALTER TABLE contact_messages ADD COLUMN attachment_url TEXT NOT NULL DEFAULT ''",
  ];
  for (const sql of safeAlters) {
    try {
      db.exec(sql);
    } catch {
      // Column already exists
    }
  }

  seedInitialData(db);
  return db;
}

function seedInitialData(db: DatabaseSync) {
  // Seed default admin account
  const userCount = (db.prepare("SELECT COUNT(*) as c FROM users").get() as { c: number }).c;
  if (userCount === 0) {
    const adminHash = hashPassword("AlLaqta@2026");
    db.prepare(
      "INSERT INTO users (username, full_name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)"
    ).run("admin", "مدير النظام — اللقطة", "admin@al-laqta.sa", adminHash, "admin");
  }

  // Seed default site settings
  const insertSetting = db.prepare(
    "INSERT OR IGNORE INTO site_settings (key, value) VALUES (?, ?)"
  );
  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    insertSetting.run(key, value);
  }

  // Seed 7 services
  const serviceCount = (db.prepare("SELECT COUNT(*) as c FROM services").get() as { c: number }).c;
  if (serviceCount === 0) {
    const stmt = db.prepare(`
      INSERT INTO services (
        slug, title, short_desc, mega_subtitle, hero_title, hero_desc, icon, image_url,
        variations_json, tags_json, benefits_json, faqs_json, sort_order, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `);
    for (const s of SEED_SERVICES) {
      stmt.run(
        s.slug,
        s.title,
        s.short_desc,
        s.mega_subtitle,
        s.hero_title,
        s.hero_desc,
        s.icon,
        s.image_url,
        JSON.stringify(s.variations),
        JSON.stringify(s.tags),
        JSON.stringify(s.benefits),
        JSON.stringify(s.faqs),
        s.sort_order
      );
    }
  }

  // Seed 6 portfolio items
  const portfolioCount = (
    db.prepare("SELECT COUNT(*) as c FROM portfolio_items").get() as { c: number }
  ).c;
  if (portfolioCount === 0) {
    const stmt = db.prepare(`
      INSERT INTO portfolio_items (
        slug, title, category, category_label, summary, description,
        materials, lighting, location, image_url, gallery_json, col_span,
        is_featured, is_demo, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const p of SEED_PORTFOLIO) {
      stmt.run(
        p.slug,
        p.title,
        p.category,
        p.category_label,
        p.summary,
        p.description,
        p.materials,
        p.lighting,
        p.location,
        p.image_url,
        JSON.stringify(p.gallery),
        p.col_span,
        p.is_featured,
        p.is_demo,
        p.sort_order
      );
    }
  }

  // Seed 3 blog posts
  const blogCount = (db.prepare("SELECT COUNT(*) as c FROM blog_posts").get() as { c: number }).c;
  if (blogCount === 0) {
    const stmt = db.prepare(`
      INSERT INTO blog_posts (slug, title, category, excerpt, content, image_url, is_published)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    for (const b of SEED_BLOG_POSTS) {
      stmt.run(b.slug, b.title, b.category, b.excerpt, b.content, b.image_url, b.is_published);
    }
  }

  // Seed 6 FAQs
  const faqCount = (db.prepare("SELECT COUNT(*) as c FROM faqs").get() as { c: number }).c;
  if (faqCount === 0) {
    const stmt = db.prepare(
      "INSERT INTO faqs (question, answer, sort_order, is_active) VALUES (?, ?, ?, 1)"
    );
    for (const f of SEED_FAQS) {
      stmt.run(f.question, f.answer, f.sort_order);
    }
  }

  // Seed 17 industries
  const indCount = (db.prepare("SELECT COUNT(*) as c FROM industries").get() as { c: number }).c;
  if (indCount === 0) {
    const stmt = db.prepare(
      "INSERT INTO industries (name, icon, image_url, description, sort_order, is_active) VALUES (?, ?, ?, ?, ?, 1)"
    );
    for (const ind of SEED_INDUSTRIES) {
      stmt.run(ind.name, ind.icon, ind.image_url, ind.description, ind.sort_order);
    }
  } else {
    // Backfill image_url for existing rows if empty
    const updateInd = db.prepare(
      "UPDATE industries SET image_url = ? WHERE name = ? AND (image_url IS NULL OR image_url = '')"
    );
    for (const ind of SEED_INDUSTRIES) {
      updateInd.run(ind.image_url, ind.name);
    }
  }

  // One-time upgrade to real AL-LAQTA work photos if DB still has old demo seed
  const upgraded = db
    .prepare("SELECT value FROM site_settings WHERE key = 'real_work_seeded_v2'")
    .get() as { value: string } | undefined;
  if (!upgraded) {
    // Update services images to real work
    const upSrv = db.prepare("UPDATE services SET image_url = ? WHERE slug = ?");
    for (const s of SEED_SERVICES) {
      upSrv.run(s.image_url, s.slug);
    }
    // Update blog images to real work
    const upBlog = db.prepare("UPDATE blog_posts SET image_url = ? WHERE slug = ?");
    for (const b of SEED_BLOG_POSTS) {
      upBlog.run(b.image_url, b.slug);
    }
    // Replace initial demo portfolio items with the 12 real work projects
    const demoOnlyCount = (
      db.prepare("SELECT COUNT(*) as c FROM portfolio_items WHERE is_demo = 0").get() as {
        c: number;
      }
    ).c;
    if (demoOnlyCount === 0) {
      db.exec("DELETE FROM portfolio_items");
      const stmtP = db.prepare(`
        INSERT INTO portfolio_items (
          slug, title, category, category_label, summary, description,
          materials, lighting, location, image_url, gallery_json, col_span,
          is_featured, is_demo, sort_order
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      for (const p of SEED_PORTFOLIO) {
        stmtP.run(
          p.slug,
          p.title,
          p.category,
          p.category_label,
          p.summary,
          p.description,
          p.materials,
          p.lighting,
          p.location,
          p.image_url,
          JSON.stringify(p.gallery),
          p.col_span,
          p.is_featured,
          p.is_demo,
          p.sort_order
        );
      }
    }
    // Ensure Google Maps embed URL is stored
    db.prepare(
      "INSERT OR REPLACE INTO site_settings (key, value) VALUES ('maps_embed_url', ?)"
    ).run(DEFAULT_SETTINGS.maps_embed_url);
    db.prepare(
      "INSERT OR REPLACE INTO site_settings (key, value) VALUES ('real_work_seeded_v2', '1')"
    ).run();
  }
}

export function getDb(): DatabaseSync {
  if (!globalForDb.__allaqtaDb) {
    globalForDb.__allaqtaDb = initDb();
  }
  return globalForDb.__allaqtaDb;
}

function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

// --- Settings ---
export function getSiteSettings(): SiteSettings {
  const db = getDb();
  const rows = db.prepare("SELECT key, value FROM site_settings").all() as Array<{
    key: string;
    value: string;
  }>;
  const map: Record<string, string> = { ...DEFAULT_SETTINGS };
  for (const row of rows) {
    map[row.key] = row.value;
  }
  return map as unknown as SiteSettings;
}

export function updateSiteSettings(updates: Record<string, string>): SiteSettings {
  const db = getDb();
  const stmt = db.prepare(
    "INSERT INTO site_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value"
  );
  for (const [key, value] of Object.entries(updates)) {
    if (typeof value === "string") {
      stmt.run(key, value);
    }
  }
  return getSiteSettings();
}

// --- Services ---
function mapServiceRow(row: Record<string, unknown>): ServiceItem {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    title: String(row.title),
    short_desc: String(row.short_desc),
    mega_subtitle: String(row.mega_subtitle || ""),
    hero_title: String(row.hero_title),
    hero_desc: String(row.hero_desc),
    icon: String(row.icon || "storefront"),
    image_url: String(row.image_url || ""),
    variations: safeJsonParse(row.variations_json as string, []),
    tags: safeJsonParse(row.tags_json as string, []),
    benefits: safeJsonParse(row.benefits_json as string, []),
    faqs: safeJsonParse(row.faqs_json as string, []),
    sort_order: Number(row.sort_order || 0),
    is_active: Number(row.is_active ?? 1),
    created_at: String(row.created_at || ""),
    updated_at: String(row.updated_at || ""),
  };
}

export function getServices(includeInactive = false): ServiceItem[] {
  const db = getDb();
  const sql = includeInactive
    ? "SELECT * FROM services ORDER BY sort_order ASC, id ASC"
    : "SELECT * FROM services WHERE is_active = 1 ORDER BY sort_order ASC, id ASC";
  const rows = db.prepare(sql).all() as Array<Record<string, unknown>>;
  return rows.map(mapServiceRow);
}

export function getServiceBySlug(slug: string): ServiceItem | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM services WHERE slug = ?")
    .get(slug) as Record<string, unknown> | undefined;
  return row ? mapServiceRow(row) : null;
}

export function getServiceById(id: number): ServiceItem | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM services WHERE id = ?")
    .get(id) as Record<string, unknown> | undefined;
  return row ? mapServiceRow(row) : null;
}

// --- Portfolio ---
function mapPortfolioRow(row: Record<string, unknown>): PortfolioItem {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    title: String(row.title),
    category: String(row.category),
    category_label: String(row.category_label),
    summary: String(row.summary || ""),
    description: String(row.description || ""),
    materials: String(row.materials || ""),
    lighting: String(row.lighting || ""),
    location: String(row.location || "جدة، السعودية"),
    image_url: String(row.image_url || ""),
    gallery: safeJsonParse(row.gallery_json as string, []),
    col_span: String(row.col_span || "md:col-span-4"),
    is_featured: Number(row.is_featured ?? 1),
    is_demo: Number(row.is_demo ?? 1),
    sort_order: Number(row.sort_order || 0),
    created_at: String(row.created_at || ""),
  };
}

export function getPortfolioItems(category?: string): PortfolioItem[] {
  const db = getDb();
  if (category && category !== "all") {
    const rows = db
      .prepare(
        "SELECT * FROM portfolio_items WHERE category = ? ORDER BY sort_order ASC, id DESC"
      )
      .all(category) as Array<Record<string, unknown>>;
    return rows.map(mapPortfolioRow);
  }
  const rows = db
    .prepare("SELECT * FROM portfolio_items ORDER BY sort_order ASC, id DESC")
    .all() as Array<Record<string, unknown>>;
  return rows.map(mapPortfolioRow);
}

export function getPortfolioBySlug(slug: string): PortfolioItem | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM portfolio_items WHERE slug = ?")
    .get(slug) as Record<string, unknown> | undefined;
  return row ? mapPortfolioRow(row) : null;
}

// --- Blog ---
export function getBlogPosts(publishedOnly = true): BlogPost[] {
  const db = getDb();
  const sql = publishedOnly
    ? "SELECT * FROM blog_posts WHERE is_published = 1 ORDER BY id DESC"
    : "SELECT * FROM blog_posts ORDER BY id DESC";
  return db.prepare(sql).all() as unknown as BlogPost[];
}

export function getBlogPostBySlug(slug: string): BlogPost | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM blog_posts WHERE slug = ?")
    .get(slug) as unknown as BlogPost | undefined;
  return row || null;
}

// --- Quotes ---
function mapQuoteRow(row: Record<string, unknown>): QuoteRequest {
  return {
    id: Number(row.id),
    full_name: String(row.full_name),
    company_name: String(row.company_name || ""),
    phone: String(row.phone),
    email: String(row.email || ""),
    service_type: String(row.service_type),
    business_type: String(row.business_type || ""),
    location: String(row.location),
    dimensions: String(row.dimensions || ""),
    budget: String(row.budget || ""),
    details: String(row.details || ""),
    site_photos: safeJsonParse(row.site_photos_json as string, []),
    design_files: safeJsonParse(row.design_files_json as string, []),
    source: String(row.source || "quick_quote"),
    status: (row.status as QuoteRequest["status"]) || "new",
    admin_notes: String(row.admin_notes || ""),
    created_at: String(row.created_at || ""),
    updated_at: String(row.updated_at || ""),
  };
}

export function getQuoteRequests(status?: string): QuoteRequest[] {
  const db = getDb();
  if (status && status !== "all") {
    const rows = db
      .prepare("SELECT * FROM quote_requests WHERE status = ? ORDER BY id DESC")
      .all(status) as Array<Record<string, unknown>>;
    return rows.map(mapQuoteRow);
  }
  const rows = db
    .prepare("SELECT * FROM quote_requests ORDER BY id DESC")
    .all() as Array<Record<string, unknown>>;
  return rows.map(mapQuoteRow);
}

// --- Contact Messages ---
export function getContactMessages(status?: string): ContactMessage[] {
  const db = getDb();
  if (status && status !== "all") {
    return db
      .prepare("SELECT * FROM contact_messages WHERE status = ? ORDER BY id DESC")
      .all(status) as unknown as ContactMessage[];
  }
  return db
    .prepare("SELECT * FROM contact_messages ORDER BY id DESC")
    .all() as unknown as ContactMessage[];
}

// --- FAQs ---
export function getFaqs(activeOnly = true): FaqItem[] {
  const db = getDb();
  const sql = activeOnly
    ? "SELECT * FROM faqs WHERE is_active = 1 ORDER BY sort_order ASC, id ASC"
    : "SELECT * FROM faqs ORDER BY sort_order ASC, id ASC";
  return db.prepare(sql).all() as unknown as FaqItem[];
}

// --- Testimonials ---
export function getTestimonials(publishedOnly = true): TestimonialItem[] {
  const db = getDb();
  const sql = publishedOnly
    ? "SELECT * FROM testimonials WHERE is_published = 1 ORDER BY id DESC"
    : "SELECT * FROM testimonials ORDER BY id DESC";
  return db.prepare(sql).all() as unknown as TestimonialItem[];
}

// --- Industries ---
export function getIndustries(activeOnly = true): IndustryItem[] {
  const db = getDb();
  const sql = activeOnly
    ? "SELECT * FROM industries WHERE is_active = 1 ORDER BY sort_order ASC, id ASC"
    : "SELECT * FROM industries ORDER BY sort_order ASC, id ASC";
  return db.prepare(sql).all() as unknown as IndustryItem[];
}

// --- Dashboard Stats ---
export function getDashboardStats() {
  const db = getDb();
  const totalQuotes = (
    db.prepare("SELECT COUNT(*) as c FROM quote_requests").get() as { c: number }
  ).c;
  const newQuotes = (
    db.prepare("SELECT COUNT(*) as c FROM quote_requests WHERE status = 'new'").get() as {
      c: number;
    }
  ).c;
  const inProgressQuotes = (
    db
      .prepare(
        "SELECT COUNT(*) as c FROM quote_requests WHERE status IN ('contacted', 'quoted', 'in_progress')"
      )
      .get() as { c: number }
  ).c;
  const completedQuotes = (
    db
      .prepare("SELECT COUNT(*) as c FROM quote_requests WHERE status = 'completed'")
      .get() as { c: number }
  ).c;
  const unreadMessages = (
    db
      .prepare("SELECT COUNT(*) as c FROM contact_messages WHERE status = 'unread'")
      .get() as { c: number }
  ).c;
  const totalMessages = (
    db.prepare("SELECT COUNT(*) as c FROM contact_messages").get() as { c: number }
  ).c;
  const totalServices = (
    db.prepare("SELECT COUNT(*) as c FROM services WHERE is_active = 1").get() as {
      c: number;
    }
  ).c;
  const totalPortfolio = (
    db.prepare("SELECT COUNT(*) as c FROM portfolio_items").get() as { c: number }
  ).c;
  const totalPosts = (
    db.prepare("SELECT COUNT(*) as c FROM blog_posts WHERE is_published = 1").get() as {
      c: number;
    }
  ).c;
  const totalFaqs = (
    db.prepare("SELECT COUNT(*) as c FROM faqs WHERE is_active = 1").get() as { c: number }
  ).c;

  const recentQuotes = getQuoteRequests().slice(0, 6);
  const recentMessages = getContactMessages().slice(0, 5);

  const byService = db
    .prepare(
      "SELECT service_type, COUNT(*) as count FROM quote_requests GROUP BY service_type ORDER BY count DESC"
    )
    .all() as Array<{ service_type: string; count: number }>;

  return {
    totalQuotes,
    newQuotes,
    inProgressQuotes,
    completedQuotes,
    unreadMessages,
    totalMessages,
    totalServices,
    totalPortfolio,
    totalPosts,
    totalFaqs,
    recentQuotes,
    recentMessages,
    byService,
  };
}
