import { MongoClient, type Db, type WithId, type Document } from "mongodb";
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

const globalForMongo = globalThis as unknown as {
  __allaqtaMongoClientPromise?: Promise<MongoClient>;
  __allaqtaSeedPromise?: Promise<void>;
  __allaqtaLastFailAt?: number;
  __allaqtaCache?: Map<string, { value: unknown; expiresAt: number }>;
};

const DB_COOLDOWN_MS = 30_000;
const PUBLIC_CACHE_TTL_MS = 60_000;

function getCacheStore(): Map<string, { value: unknown; expiresAt: number }> {
  if (!globalForMongo.__allaqtaCache) {
    globalForMongo.__allaqtaCache = new Map();
  }
  return globalForMongo.__allaqtaCache;
}

export function invalidatePublicCache(): void {
  getCacheStore().clear();
}

async function withPublicCache<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
  const store = getCacheStore();
  const entry = store.get(key);
  if (entry && entry.expiresAt > Date.now()) {
    return entry.value as T;
  }
  const value = await fetcher();
  store.set(key, { value, expiresAt: Date.now() + PUBLIC_CACHE_TTL_MS });
  return value;
}

function getMongoUri(): string {
  const raw = process.env.MONGODB_URI || "";
  const uri = raw.trim().replace(/^["']|["']$/g, "");
  if (!uri) {
    throw new Error(
      "MONGODB_URI environment variable is missing. Please configure it in .env.local or Vercel Environment Variables."
    );
  }
  return uri;
}

function getDbName(): string {
  return (process.env.MONGODB_DB || "al_laqta").trim() || "al_laqta";
}

function nowIso(): string {
  return new Date().toISOString().replace("T", " ").slice(0, 19);
}

async function getRawDb(forceRetry = false): Promise<Db> {
  if (
    !forceRetry &&
    globalForMongo.__allaqtaLastFailAt &&
    Date.now() - globalForMongo.__allaqtaLastFailAt < DB_COOLDOWN_MS
  ) {
    throw new Error("MongoDB temporarily in fallback cooldown");
  }

  if (!globalForMongo.__allaqtaMongoClientPromise) {
    const client = new MongoClient(getMongoUri(), {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 2500,
      connectTimeoutMS: 2500,
    });
    globalForMongo.__allaqtaMongoClientPromise = client
      .connect()
      .then((connected) => {
        globalForMongo.__allaqtaLastFailAt = undefined;
        return connected;
      })
      .catch((err) => {
        globalForMongo.__allaqtaMongoClientPromise = undefined;
        globalForMongo.__allaqtaLastFailAt = Date.now();
        throw err;
      });
  }
  const client = await globalForMongo.__allaqtaMongoClientPromise;
  return client.db(getDbName());
}

export async function getNextSequence(name: string): Promise<number> {
  const db = await getRawDb();
  const res = await db
    .collection<{ _id: string; seq: number }>("counters")
    .findOneAndUpdate(
      { _id: name },
      { $inc: { seq: 1 } },
      { upsert: true, returnDocument: "after" }
    );
  return res?.seq ?? 1;
}

async function setSequenceIfLower(name: string, value: number): Promise<void> {
  const db = await getRawDb();
  await db
    .collection<{ _id: string; seq: number }>("counters")
    .updateOne({ _id: name }, { $max: { seq: value } }, { upsert: true });
}

async function ensureSeeded(db: Db): Promise<void> {
  // Ensure indexes
  await Promise.all([
    db.collection("users").createIndex({ username: 1 }, { unique: true }),
    db.collection("users").createIndex({ id: 1 }, { unique: true }),
    db.collection("site_settings").createIndex({ key: 1 }, { unique: true }),
    db.collection("services").createIndex({ slug: 1 }, { unique: true }),
    db.collection("services").createIndex({ id: 1 }, { unique: true }),
    db.collection("portfolio_items").createIndex({ slug: 1 }, { unique: true }),
    db.collection("portfolio_items").createIndex({ id: 1 }, { unique: true }),
    db.collection("blog_posts").createIndex({ slug: 1 }, { unique: true }),
    db.collection("blog_posts").createIndex({ id: 1 }, { unique: true }),
    db.collection("quote_requests").createIndex({ id: 1 }, { unique: true }),
    db.collection("contact_messages").createIndex({ id: 1 }, { unique: true }),
    db.collection("faqs").createIndex({ id: 1 }, { unique: true }),
    db.collection("testimonials").createIndex({ id: 1 }, { unique: true }),
    db.collection("industries").createIndex({ id: 1 }, { unique: true }),
  ]);

  const now = nowIso();

  // 1. Seed default admin user
  const userCount = await db.collection("users").countDocuments();
  if (userCount === 0) {
    await db.collection("users").insertOne({
      id: 1,
      username: "admin",
      full_name: "مدير منصة اللقطة",
      email: "admin@allaqta-jeddah.sa",
      password_hash: hashPassword("AlLaqta@2026"),
      role: "admin",
      created_at: now,
    });
    await setSequenceIfLower("users", 1);
  }

  // 2. Seed site_settings defaults (insert missing keys only)
  const settingsOps = Object.entries(DEFAULT_SETTINGS).map(([key, value]) => ({
    updateOne: {
      filter: { key },
      update: { $setOnInsert: { key, value } },
      upsert: true,
    },
  }));
  if (settingsOps.length > 0) {
    await db.collection("site_settings").bulkWrite(settingsOps);
  }

  // 3. Seed 7 services
  const servicesCount = await db.collection("services").countDocuments();
  if (servicesCount === 0) {
    const docs = SEED_SERVICES.map((s, idx) => ({
      id: idx + 1,
      slug: s.slug,
      title: s.title,
      short_desc: s.short_desc,
      mega_subtitle: s.mega_subtitle,
      hero_title: s.hero_title,
      hero_desc: s.hero_desc,
      icon: s.icon,
      image_url: s.image_url,
      variations: s.variations,
      tags: s.tags,
      benefits: s.benefits,
      faqs: s.faqs,
      sort_order: s.sort_order,
      is_active: 1,
      created_at: now,
      updated_at: now,
    }));
    await db.collection("services").insertMany(docs);
    await setSequenceIfLower("services", docs.length);
  }

  // 4. Seed 12 real-work portfolio items
  const portfolioCount = await db.collection("portfolio_items").countDocuments();
  if (portfolioCount === 0) {
    const docs = SEED_PORTFOLIO.map((p, idx) => ({
      id: idx + 1,
      slug: p.slug,
      title: p.title,
      category: p.category,
      category_label: p.category_label,
      summary: p.summary,
      description: p.description,
      materials: p.materials,
      lighting: p.lighting,
      location: p.location,
      image_url: p.image_url,
      gallery: p.gallery,
      col_span: p.col_span,
      is_featured: p.is_featured,
      is_demo: p.is_demo,
      sort_order: p.sort_order,
      created_at: now,
    }));
    await db.collection("portfolio_items").insertMany(docs);
    await setSequenceIfLower("portfolio_items", docs.length);
  }

  // 5. Seed 3 blog posts
  const blogCount = await db.collection("blog_posts").countDocuments();
  if (blogCount === 0) {
    const docs = SEED_BLOG_POSTS.map((b, idx) => ({
      id: idx + 1,
      slug: b.slug,
      title: b.title,
      category: b.category,
      excerpt: b.excerpt,
      content: b.content,
      image_url: b.image_url,
      is_published: b.is_published,
      created_at: now,
      updated_at: now,
    }));
    await db.collection("blog_posts").insertMany(docs);
    await setSequenceIfLower("blog_posts", docs.length);
  }

  // 6. Seed 6 FAQs
  const faqCount = await db.collection("faqs").countDocuments();
  if (faqCount === 0) {
    const docs = SEED_FAQS.map((f, idx) => ({
      id: idx + 1,
      question: f.question,
      answer: f.answer,
      sort_order: f.sort_order,
      is_active: 1,
      created_at: now,
    }));
    await db.collection("faqs").insertMany(docs);
    await setSequenceIfLower("faqs", docs.length);
  }

  // 7. Seed 17 industries
  const indCount = await db.collection("industries").countDocuments();
  if (indCount === 0) {
    const docs = SEED_INDUSTRIES.map((ind, idx) => ({
      id: idx + 1,
      name: ind.name,
      icon: ind.icon,
      image_url: ind.image_url,
      description: ind.description,
      sort_order: ind.sort_order,
      is_active: 1,
    }));
    await db.collection("industries").insertMany(docs);
    await setSequenceIfLower("industries", docs.length);
  }
}

export async function getDb(forceRetry = false): Promise<Db> {
  const db = await getRawDb(forceRetry);
  if (!globalForMongo.__allaqtaSeedPromise) {
    globalForMongo.__allaqtaSeedPromise = ensureSeeded(db).catch((err) => {
      globalForMongo.__allaqtaSeedPromise = undefined;
      throw err;
    });
  }
  await globalForMongo.__allaqtaSeedPromise;
  return db;
}

function stripMongoId<T>(doc: WithId<Document> | Document): T {
  const { _id: _unused, ...rest } = doc as Record<string, unknown>;
  void _unused;
  return rest as T;
}

// --- Users / Auth ---
export interface UserRecord {
  id: number;
  username: string;
  full_name: string;
  email: string;
  password_hash: string;
  role: string;
}

export async function findUserByLogin(login: string): Promise<UserRecord | null> {
  const db = await getDb(true);
  const doc = await db.collection("users").findOne({
    $or: [{ username: login }, { email: login }],
  });
  return doc ? stripMongoId<UserRecord>(doc) : null;
}

export async function getUserPasswordHashById(id: number): Promise<string | null> {
  const db = await getDb();
  const doc = await db
    .collection("users")
    .findOne({ id }, { projection: { password_hash: 1 } });
  return doc ? String(doc.password_hash || "") : null;
}

export async function updateUserPasswordHash(id: number, newHash: string): Promise<void> {
  const db = await getDb();
  await db
    .collection("users")
    .updateOne({ id }, { $set: { password_hash: newHash } });
}

// --- Fallback Seed Helpers (prevent public white-screen if DB is temporarily unreachable) ---
function fallbackServices(): ServiceItem[] {
  return SEED_SERVICES.map((s, idx) => ({
    id: idx + 1,
    slug: s.slug,
    title: s.title,
    short_desc: s.short_desc,
    mega_subtitle: s.mega_subtitle,
    hero_title: s.hero_title,
    hero_desc: s.hero_desc,
    icon: s.icon,
    image_url: s.image_url,
    variations: s.variations,
    tags: s.tags,
    benefits: s.benefits,
    faqs: s.faqs,
    sort_order: s.sort_order,
    is_active: 1,
    created_at: "",
    updated_at: "",
  }));
}

function fallbackPortfolio(category?: string): PortfolioItem[] {
  const all: PortfolioItem[] = SEED_PORTFOLIO.map((p, idx) => ({
    id: idx + 1,
    slug: p.slug,
    title: p.title,
    category: p.category,
    category_label: p.category_label,
    summary: p.summary,
    description: p.description,
    materials: p.materials,
    lighting: p.lighting,
    location: p.location,
    image_url: p.image_url,
    gallery: p.gallery,
    col_span: p.col_span,
    is_featured: p.is_featured,
    is_demo: p.is_demo,
    sort_order: p.sort_order,
    created_at: "",
  }));
  return category && category !== "all"
    ? all.filter((item) => item.category === category)
    : all;
}

function fallbackBlogPosts(): BlogPost[] {
  return SEED_BLOG_POSTS.map((b, idx) => ({
    id: idx + 1,
    slug: b.slug,
    title: b.title,
    category: b.category,
    excerpt: b.excerpt,
    content: b.content,
    image_url: b.image_url,
    is_published: b.is_published,
    created_at: "",
    updated_at: "",
  }));
}

function fallbackFaqs(): FaqItem[] {
  return SEED_FAQS.map((f, idx) => ({
    id: idx + 1,
    question: f.question,
    answer: f.answer,
    sort_order: f.sort_order,
    is_active: 1,
    created_at: "",
  }));
}

function fallbackIndustries(): IndustryItem[] {
  return SEED_INDUSTRIES.map((ind, idx) => ({
    id: idx + 1,
    name: ind.name,
    icon: ind.icon,
    image_url: ind.image_url,
    description: ind.description,
    sort_order: ind.sort_order,
    is_active: 1,
  }));
}

// --- Settings ---
export async function getSiteSettings(): Promise<SiteSettings> {
  return withPublicCache("site_settings", async () => {
    try {
      const db = await getDb();
      const rows = await db.collection("site_settings").find().toArray();
      const map: Record<string, string> = { ...DEFAULT_SETTINGS };
      for (const row of rows) {
        if (typeof row.key === "string" && typeof row.value === "string") {
          map[row.key] = row.value;
        }
      }
      return map as unknown as SiteSettings;
    } catch (err) {
      console.error("MongoDB getSiteSettings fallback:", err);
      return { ...DEFAULT_SETTINGS } as unknown as SiteSettings;
    }
  });
}

export async function updateSiteSettings(
  updates: Record<string, string>
): Promise<SiteSettings> {
  const db = await getDb(true);
  const ops = Object.entries(updates)
    .filter(([, value]) => typeof value === "string")
    .map(([key, value]) => ({
      updateOne: {
        filter: { key },
        update: { $set: { key, value } },
        upsert: true,
      },
    }));
  if (ops.length > 0) {
    await db.collection("site_settings").bulkWrite(ops);
  }
  invalidatePublicCache();
  return getSiteSettings();
}

// --- Services ---
function mapServiceDoc(doc: Document): ServiceItem {
  const r = stripMongoId<Record<string, unknown>>(doc);
  return {
    id: Number(r.id),
    slug: String(r.slug),
    title: String(r.title),
    short_desc: String(r.short_desc || ""),
    mega_subtitle: String(r.mega_subtitle || ""),
    hero_title: String(r.hero_title || ""),
    hero_desc: String(r.hero_desc || ""),
    icon: String(r.icon || "storefront"),
    image_url: String(r.image_url || ""),
    variations: Array.isArray(r.variations) ? r.variations : [],
    tags: Array.isArray(r.tags) ? r.tags : [],
    benefits: Array.isArray(r.benefits) ? r.benefits : [],
    faqs: Array.isArray(r.faqs) ? r.faqs : [],
    sort_order: Number(r.sort_order || 0),
    is_active: Number(r.is_active ?? 1),
    created_at: String(r.created_at || ""),
    updated_at: String(r.updated_at || ""),
  };
}

export async function getServices(includeInactive = false): Promise<ServiceItem[]> {
  return withPublicCache(`services:${includeInactive ? "all" : "active"}`, async () => {
    try {
      const db = await getDb();
      const filter = includeInactive ? {} : { is_active: 1 };
      const rows = await db
        .collection("services")
        .find(filter)
        .sort({ sort_order: 1, id: 1 })
        .toArray();
      return rows.map(mapServiceDoc);
    } catch (err) {
      console.error("MongoDB getServices fallback:", err);
      return fallbackServices();
    }
  });
}

export async function getServiceBySlug(slug: string): Promise<ServiceItem | null> {
  try {
    const db = await getDb();
    const row = await db.collection("services").findOne({ slug });
    return row ? mapServiceDoc(row) : null;
  } catch (err) {
    console.error("MongoDB getServiceBySlug fallback:", err);
    return fallbackServices().find((s) => s.slug === slug) || null;
  }
}

export async function getServiceById(id: number): Promise<ServiceItem | null> {
  const db = await getDb();
  const row = await db.collection("services").findOne({ id });
  return row ? mapServiceDoc(row) : null;
}

export async function createService(data: Omit<ServiceItem, "id" | "created_at" | "updated_at">): Promise<number> {
  const db = await getDb();
  const id = await getNextSequence("services");
  const now = nowIso();
  await db.collection("services").insertOne({
    id,
    ...data,
    created_at: now,
    updated_at: now,
  });
  return id;
}

export async function updateService(
  id: number,
  updates: Partial<Omit<ServiceItem, "id" | "created_at">>
): Promise<boolean> {
  const db = await getDb();
  const res = await db
    .collection("services")
    .updateOne({ id }, { $set: { ...updates, updated_at: nowIso() } });
  return res.matchedCount > 0;
}

export async function deleteService(id: number): Promise<void> {
  const db = await getDb();
  await db.collection("services").deleteOne({ id });
}

// --- Portfolio ---
function mapPortfolioDoc(doc: Document): PortfolioItem {
  const r = stripMongoId<Record<string, unknown>>(doc);
  return {
    id: Number(r.id),
    slug: String(r.slug),
    title: String(r.title),
    category: String(r.category),
    category_label: String(r.category_label || ""),
    summary: String(r.summary || ""),
    description: String(r.description || ""),
    materials: String(r.materials || ""),
    lighting: String(r.lighting || ""),
    location: String(r.location || "جدة، السعودية"),
    image_url: String(r.image_url || ""),
    gallery: Array.isArray(r.gallery) ? r.gallery : [],
    col_span: String(r.col_span || "md:col-span-4"),
    is_featured: Number(r.is_featured ?? 1),
    is_demo: Number(r.is_demo ?? 1),
    sort_order: Number(r.sort_order || 0),
    created_at: String(r.created_at || ""),
  };
}

export async function getPortfolioItems(category?: string): Promise<PortfolioItem[]> {
  return withPublicCache(`portfolio:${category || "all"}`, async () => {
    try {
      const db = await getDb();
      const filter = category && category !== "all" ? { category } : {};
      const rows = await db
        .collection("portfolio_items")
        .find(filter)
        .sort({ sort_order: 1, id: -1 })
        .toArray();
      return rows.map(mapPortfolioDoc);
    } catch (err) {
      console.error("MongoDB getPortfolioItems fallback:", err);
      return fallbackPortfolio(category);
    }
  });
}

export async function getPortfolioBySlug(slug: string): Promise<PortfolioItem | null> {
  try {
    const db = await getDb();
    const row = await db.collection("portfolio_items").findOne({ slug });
    return row ? mapPortfolioDoc(row) : null;
  } catch (err) {
    console.error("MongoDB getPortfolioBySlug fallback:", err);
    return fallbackPortfolio().find((p) => p.slug === slug) || null;
  }
}

export async function getPortfolioById(id: number): Promise<PortfolioItem | null> {
  const db = await getDb();
  const row = await db.collection("portfolio_items").findOne({ id });
  return row ? mapPortfolioDoc(row) : null;
}

export async function createPortfolioItem(
  data: Omit<PortfolioItem, "id" | "created_at">
): Promise<number> {
  const db = await getDb();
  const id = await getNextSequence("portfolio_items");
  await db.collection("portfolio_items").insertOne({
    id,
    ...data,
    created_at: nowIso(),
  });
  return id;
}

export async function updatePortfolioItem(
  id: number,
  updates: Partial<Omit<PortfolioItem, "id" | "created_at">>
): Promise<boolean> {
  const db = await getDb();
  const res = await db
    .collection("portfolio_items")
    .updateOne({ id }, { $set: updates });
  return res.matchedCount > 0;
}

export async function deletePortfolioItem(id: number): Promise<void> {
  const db = await getDb();
  await db.collection("portfolio_items").deleteOne({ id });
}

// --- Blog ---
function mapBlogDoc(doc: Document): BlogPost {
  const r = stripMongoId<Record<string, unknown>>(doc);
  return {
    id: Number(r.id),
    slug: String(r.slug),
    title: String(r.title),
    category: String(r.category || ""),
    excerpt: String(r.excerpt || ""),
    content: String(r.content || ""),
    image_url: String(r.image_url || ""),
    is_published: Number(r.is_published ?? 1),
    created_at: String(r.created_at || ""),
    updated_at: String(r.updated_at || ""),
  };
}

export async function getBlogPosts(publishedOnly = true): Promise<BlogPost[]> {
  return withPublicCache(`blog:${publishedOnly ? "pub" : "all"}`, async () => {
    try {
      const db = await getDb();
      const filter = publishedOnly ? { is_published: 1 } : {};
      const rows = await db
        .collection("blog_posts")
        .find(filter)
        .sort({ id: -1 })
        .toArray();
      return rows.map(mapBlogDoc);
    } catch (err) {
      console.error("MongoDB getBlogPosts fallback:", err);
      return fallbackBlogPosts();
    }
  });
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  try {
    const db = await getDb();
    const row = await db.collection("blog_posts").findOne({ slug });
    return row ? mapBlogDoc(row) : null;
  } catch (err) {
    console.error("MongoDB getBlogPostBySlug fallback:", err);
    return fallbackBlogPosts().find((b) => b.slug === slug) || null;
  }
}

export async function getBlogPostById(id: number): Promise<BlogPost | null> {
  const db = await getDb();
  const row = await db.collection("blog_posts").findOne({ id });
  return row ? mapBlogDoc(row) : null;
}

export async function createBlogPost(
  data: Omit<BlogPost, "id" | "created_at" | "updated_at">
): Promise<number> {
  const db = await getDb();
  const id = await getNextSequence("blog_posts");
  const now = nowIso();
  await db.collection("blog_posts").insertOne({
    id,
    ...data,
    created_at: now,
    updated_at: now,
  });
  return id;
}

export async function updateBlogPost(
  id: number,
  updates: Partial<Omit<BlogPost, "id" | "created_at">>
): Promise<boolean> {
  const db = await getDb();
  const res = await db
    .collection("blog_posts")
    .updateOne({ id }, { $set: { ...updates, updated_at: nowIso() } });
  return res.matchedCount > 0;
}

export async function deleteBlogPost(id: number): Promise<void> {
  const db = await getDb();
  await db.collection("blog_posts").deleteOne({ id });
}

// --- Quotes ---
function mapQuoteDoc(doc: Document): QuoteRequest {
  const r = stripMongoId<Record<string, unknown>>(doc);
  return {
    id: Number(r.id),
    full_name: String(r.full_name),
    company_name: String(r.company_name || ""),
    phone: String(r.phone),
    email: String(r.email || ""),
    service_type: String(r.service_type),
    business_type: String(r.business_type || ""),
    location: String(r.location),
    dimensions: String(r.dimensions || ""),
    budget: String(r.budget || ""),
    details: String(r.details || ""),
    site_photos: Array.isArray(r.site_photos) ? r.site_photos : [],
    design_files: Array.isArray(r.design_files) ? r.design_files : [],
    source: String(r.source || "quick_quote"),
    status: (r.status as QuoteRequest["status"]) || "new",
    admin_notes: String(r.admin_notes || ""),
    created_at: String(r.created_at || ""),
    updated_at: String(r.updated_at || ""),
  };
}

export async function getQuoteRequests(status?: string): Promise<QuoteRequest[]> {
  const db = await getDb();
  const filter = status && status !== "all" ? { status } : {};
  const rows = await db
    .collection("quote_requests")
    .find(filter)
    .sort({ id: -1 })
    .toArray();
  return rows.map(mapQuoteDoc);
}

export async function getQuoteRequestById(id: number): Promise<QuoteRequest | null> {
  const db = await getDb(true);
  const row = await db.collection("quote_requests").findOne({ id });
  return row ? mapQuoteDoc(row) : null;
}

export async function createQuoteRequest(
  data: Omit<QuoteRequest, "id" | "status" | "admin_notes" | "created_at" | "updated_at">
): Promise<number> {
  const db = await getDb(true);
  const id = await getNextSequence("quote_requests");
  const now = nowIso();
  await db.collection("quote_requests").insertOne({
    id,
    ...data,
    status: "new",
    admin_notes: "",
    created_at: now,
    updated_at: now,
  });
  return id;
}

export async function updateQuoteRequest(
  id: number,
  updates: { status?: QuoteRequest["status"]; admin_notes?: string }
): Promise<boolean> {
  const db = await getDb();
  const res = await db
    .collection("quote_requests")
    .updateOne({ id }, { $set: { ...updates, updated_at: nowIso() } });
  return res.matchedCount > 0;
}

export async function deleteQuoteRequest(id: number): Promise<void> {
  const db = await getDb();
  await db.collection("quote_requests").deleteOne({ id });
}

// --- Contact Messages ---
function mapMessageDoc(doc: Document): ContactMessage {
  const r = stripMongoId<Record<string, unknown>>(doc);
  return {
    id: Number(r.id),
    full_name: String(r.full_name),
    phone: String(r.phone),
    email: String(r.email || ""),
    subject: String(r.subject || "استفسار عام"),
    preferred_contact: String(r.preferred_contact || "whatsapp"),
    district: String(r.district || ""),
    attachment_url: String(r.attachment_url || ""),
    message: String(r.message),
    status: (r.status as ContactMessage["status"]) || "unread",
    admin_notes: String(r.admin_notes || ""),
    created_at: String(r.created_at || ""),
  };
}

export async function getContactMessages(status?: string): Promise<ContactMessage[]> {
  const db = await getDb();
  const filter = status && status !== "all" ? { status } : {};
  const rows = await db
    .collection("contact_messages")
    .find(filter)
    .sort({ id: -1 })
    .toArray();
  return rows.map(mapMessageDoc);
}

export async function getContactMessageById(id: number): Promise<ContactMessage | null> {
  const db = await getDb();
  const row = await db.collection("contact_messages").findOne({ id });
  return row ? mapMessageDoc(row) : null;
}

export async function createContactMessage(
  data: Omit<ContactMessage, "id" | "status" | "admin_notes" | "created_at">
): Promise<number> {
  const db = await getDb(true);
  const id = await getNextSequence("contact_messages");
  await db.collection("contact_messages").insertOne({
    id,
    ...data,
    status: "unread",
    admin_notes: "",
    created_at: nowIso(),
  });
  return id;
}

export async function updateContactMessage(
  id: number,
  updates: { status?: ContactMessage["status"]; admin_notes?: string }
): Promise<boolean> {
  const db = await getDb();
  const res = await db
    .collection("contact_messages")
    .updateOne({ id }, { $set: updates });
  return res.matchedCount > 0;
}

export async function deleteContactMessage(id: number): Promise<void> {
  const db = await getDb();
  await db.collection("contact_messages").deleteOne({ id });
}

// --- FAQs ---
export async function getFaqs(activeOnly = true): Promise<FaqItem[]> {
  return withPublicCache(`faqs:${activeOnly ? "active" : "all"}`, async () => {
    try {
      const db = await getDb();
      const filter = activeOnly ? { is_active: 1 } : {};
      const rows = await db
        .collection("faqs")
        .find(filter)
        .sort({ sort_order: 1, id: 1 })
        .toArray();
      return rows.map((d) => stripMongoId<FaqItem>(d));
    } catch (err) {
      console.error("MongoDB getFaqs fallback:", err);
      return fallbackFaqs();
    }
  });
}

export async function getFaqById(id: number): Promise<FaqItem | null> {
  const db = await getDb();
  const row = await db.collection("faqs").findOne({ id });
  return row ? stripMongoId<FaqItem>(row) : null;
}

export async function createFaq(
  data: Omit<FaqItem, "id" | "created_at">
): Promise<number> {
  const db = await getDb();
  const id = await getNextSequence("faqs");
  await db.collection("faqs").insertOne({ id, ...data, created_at: nowIso() });
  return id;
}

export async function updateFaq(id: number, updates: Partial<Omit<FaqItem, "id">>): Promise<boolean> {
  const db = await getDb();
  const res = await db.collection("faqs").updateOne({ id }, { $set: updates });
  return res.matchedCount > 0;
}

export async function deleteFaq(id: number): Promise<void> {
  const db = await getDb();
  await db.collection("faqs").deleteOne({ id });
}

// --- Testimonials ---
export async function getTestimonials(publishedOnly = true): Promise<TestimonialItem[]> {
  return withPublicCache(`testimonials:${publishedOnly ? "pub" : "all"}`, async () => {
    try {
      const db = await getDb();
      const filter = publishedOnly ? { is_published: 1 } : {};
      const rows = await db
        .collection("testimonials")
        .find(filter)
        .sort({ id: -1 })
        .toArray();
      return rows.map((d) => stripMongoId<TestimonialItem>(d));
    } catch (err) {
      console.error("MongoDB getTestimonials fallback:", err);
      return [];
    }
  });
}

export async function getTestimonialById(id: number): Promise<TestimonialItem | null> {
  const db = await getDb();
  const row = await db.collection("testimonials").findOne({ id });
  return row ? stripMongoId<TestimonialItem>(row) : null;
}

export async function createTestimonial(
  data: Omit<TestimonialItem, "id" | "created_at">
): Promise<number> {
  const db = await getDb();
  const id = await getNextSequence("testimonials");
  await db.collection("testimonials").insertOne({
    id,
    ...data,
    created_at: nowIso(),
  });
  return id;
}

export async function updateTestimonial(
  id: number,
  updates: Partial<Omit<TestimonialItem, "id" | "created_at">>
): Promise<boolean> {
  const db = await getDb();
  const res = await db
    .collection("testimonials")
    .updateOne({ id }, { $set: updates });
  return res.matchedCount > 0;
}

export async function deleteTestimonial(id: number): Promise<void> {
  const db = await getDb();
  await db.collection("testimonials").deleteOne({ id });
}

// --- Industries ---
export async function getIndustries(activeOnly = true): Promise<IndustryItem[]> {
  return withPublicCache(`industries:${activeOnly ? "active" : "all"}`, async () => {
    try {
      const db = await getDb();
      const filter = activeOnly ? { is_active: 1 } : {};
      const rows = await db
        .collection("industries")
        .find(filter)
        .sort({ sort_order: 1, id: 1 })
        .toArray();
      return rows.map((d) => stripMongoId<IndustryItem>(d));
    } catch (err) {
      console.error("MongoDB getIndustries fallback:", err);
      return fallbackIndustries();
    }
  });
}

export async function getIndustryById(id: number): Promise<IndustryItem | null> {
  const db = await getDb(true);
  const row = await db.collection("industries").findOne({ id });
  return row ? stripMongoId<IndustryItem>(row) : null;
}

export async function updateIndustry(
  id: number,
  updates: Partial<Omit<IndustryItem, "id">>
): Promise<boolean> {
  const db = await getDb(true);
  const res = await db.collection("industries").updateOne({ id }, { $set: updates });
  invalidatePublicCache();
  return res.matchedCount > 0;
}

// --- Dashboard Stats ---
export async function getDashboardStats() {
  const db = await getDb();
  const [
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
    byServiceAgg,
  ] = await Promise.all([
    db.collection("quote_requests").countDocuments(),
    db.collection("quote_requests").countDocuments({ status: "new" }),
    db
      .collection("quote_requests")
      .countDocuments({ status: { $in: ["contacted", "quoted", "in_progress"] } }),
    db.collection("quote_requests").countDocuments({ status: "completed" }),
    db.collection("contact_messages").countDocuments({ status: "unread" }),
    db.collection("contact_messages").countDocuments(),
    db.collection("services").countDocuments({ is_active: 1 }),
    db.collection("portfolio_items").countDocuments(),
    db.collection("blog_posts").countDocuments({ is_published: 1 }),
    db.collection("faqs").countDocuments({ is_active: 1 }),
    getQuoteRequests().then((all) => all.slice(0, 6)),
    getContactMessages().then((all) => all.slice(0, 5)),
    db
      .collection("quote_requests")
      .aggregate<{ _id: string; count: number }>([
        { $group: { _id: "$service_type", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ])
      .toArray(),
  ]);

  const byService = byServiceAgg.map((item) => ({
    service_type: String(item._id || ""),
    count: Number(item.count || 0),
  }));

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
