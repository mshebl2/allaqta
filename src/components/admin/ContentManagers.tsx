"use client";

import { useState } from "react";
import type {
  BlogPost,
  FaqItem,
  PortfolioItem,
  ServiceItem,
  SiteSettings,
  TestimonialItem,
} from "@/lib/types";

async function uploadImageFile(file: File): Promise<string | null> {
  const fd = new FormData();
  fd.append("file", file);
  const res = await fetch("/api/upload", { method: "POST", body: fd });
  const data = await res.json();
  return res.ok && data.url ? data.url : null;
}

/* ==================== SERVICES MANAGER ==================== */
export function ServicesManager({
  services,
  onRefresh,
}: {
  services: ServiceItem[];
  onRefresh: () => void;
}) {
  const [editing, setEditing] = useState<Partial<ServiceItem> | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing?.title) return;
    setSaving(true);
    if (editing.id) {
      await fetch(`/api/services/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
    } else {
      await fetch("/api/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
    }
    setSaving(false);
    setEditing(null);
    onRefresh();
  }

  async function toggleActive(s: ServiceItem) {
    await fetch(`/api/services/${s.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: s.is_active ? 0 : 1 }),
    });
    onRefresh();
  }

  async function removeService(id: number) {
    if (!confirm("هل تريد حذف هذه الخدمة؟")) return;
    await fetch(`/api/services/${id}`, { method: "DELETE" });
    onRefresh();
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <p className="font-body text-body-sm text-on-surface-secondary">
          إدارة جميع الخدمات المعروضة في الصفحة الرئيسية والقائمة المنسدلة وصفحات التفاصيل
        </p>
        <button
          type="button"
          onClick={() =>
            setEditing({
              title: "",
              slug: "",
              short_desc: "",
              mega_subtitle: "",
              hero_title: "",
              hero_desc: "",
              icon: "storefront",
              image_url: "/images/service-commercial-signs.jpg",
              is_active: 1,
              sort_order: services.length + 1,
            })
          }
          className="bg-accent hover:bg-accent-hover text-on-accent px-4 py-2 rounded font-label text-label-md inline-flex items-center gap-1.5"
        >
          <span className="material-symbols-outlined text-body-lg">add</span>
          <span>إضافة خدمة جديدة</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {services.map((s) => (
          <div
            key={s.id}
            className="bg-surface border border-border rounded-md overflow-hidden flex flex-col"
          >
            <img src={s.image_url} alt={s.title} className="w-full h-36 object-cover" />
            <div className="p-4 flex flex-col gap-2 flex-1 justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-title text-title-md text-primary">{s.title}</h3>
                  <span
                    className={`px-2 py-0.5 rounded text-label-sm border ${
                      s.is_active
                        ? "bg-success-soft text-success border-success/30"
                        : "bg-surface-secondary text-on-surface-secondary border-border"
                    }`}
                  >
                    {s.is_active ? "مفعل" : "مخفي"}
                  </span>
                </div>
                <p className="font-body text-body-sm text-on-surface-secondary mt-1 line-clamp-2">
                  {s.short_desc}
                </p>
              </div>
              <div className="flex items-center gap-2 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setEditing(s)}
                  className="flex-1 bg-primary text-on-primary py-1.5 rounded font-label text-label-sm"
                >
                  تعديل
                </button>
                <button
                  type="button"
                  onClick={() => toggleActive(s)}
                  className="px-3 py-1.5 rounded bg-surface-secondary border border-border text-primary font-label text-label-sm"
                >
                  {s.is_active ? "إخفاء" : "تفعيل"}
                </button>
                <button
                  type="button"
                  onClick={() => removeService(s.id)}
                  className="px-2.5 py-1.5 rounded bg-error-soft text-error font-label text-label-sm"
                >
                  حذف
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-primary-dark/60 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSave}
            className="bg-surface border border-border rounded-md w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h3 className="font-headline text-headline-sm text-primary">
                {editing.id ? `تعديل خدمة: ${editing.title}` : "إضافة خدمة جديدة"}
              </h3>
              <button type="button" onClick={() => setEditing(null)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-primary">اسم الخدمة *</span>
                <input
                  required
                  value={editing.title || ""}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="rounded bg-surface-secondary border border-border px-3 py-2 text-body-sm"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-primary">الرابط المختصر (Slug)</span>
                <input
                  dir="ltr"
                  value={editing.slug || ""}
                  onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                  placeholder="channel-letters"
                  className="rounded bg-surface-secondary border border-border px-3 py-2 text-body-sm font-mono"
                />
              </label>
              <label className="flex flex-col gap-1 md:col-span-2">
                <span className="font-label text-label-md text-primary">الوصف المختصر</span>
                <textarea
                  rows={2}
                  value={editing.short_desc || ""}
                  onChange={(e) => setEditing({ ...editing, short_desc: e.target.value })}
                  className="rounded bg-surface-secondary border border-border px-3 py-2 text-body-sm"
                />
              </label>
              <label className="flex flex-col gap-1 md:col-span-2">
                <span className="font-label text-label-md text-primary">عنوان صفحة الخدمة (H1)</span>
                <input
                  value={editing.hero_title || ""}
                  onChange={(e) => setEditing({ ...editing, hero_title: e.target.value })}
                  className="rounded bg-surface-secondary border border-border px-3 py-2 text-body-sm"
                />
              </label>
              <label className="flex flex-col gap-1 md:col-span-2">
                <span className="font-label text-label-md text-primary">وصف البانر الرئيسي</span>
                <textarea
                  rows={2}
                  value={editing.hero_desc || ""}
                  onChange={(e) => setEditing({ ...editing, hero_desc: e.target.value })}
                  className="rounded bg-surface-secondary border border-border px-3 py-2 text-body-sm"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-primary">أيقونة Material Symbols</span>
                <input
                  dir="ltr"
                  value={editing.icon || "storefront"}
                  onChange={(e) => setEditing({ ...editing, icon: e.target.value })}
                  className="rounded bg-surface-secondary border border-border px-3 py-2 text-body-sm font-mono"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-primary">رفع صورة جديدة</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setUploading(true);
                    const url = await uploadImageFile(file);
                    if (url) setEditing({ ...editing, image_url: url });
                    setUploading(false);
                  }}
                  className="text-body-sm"
                />
                {uploading && <span className="text-label-sm text-accent">جاري الرفع...</span>}
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-border">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded border border-border text-primary font-label text-label-md"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={saving}
                className="bg-accent hover:bg-accent-hover text-on-accent px-5 py-2 rounded font-label text-label-md"
              >
                {saving ? "جاري الحفظ..." : "حفظ الخدمة"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

/* ==================== PORTFOLIO MANAGER ==================== */
export function PortfolioManager({
  items,
  onRefresh,
}: {
  items: PortfolioItem[];
  onRefresh: () => void;
}) {
  const [editing, setEditing] = useState<Partial<PortfolioItem> | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing?.title) return;
    setSaving(true);
    if (editing.id) {
      await fetch(`/api/portfolio/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
    } else {
      await fetch("/api/portfolio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
    }
    setSaving(false);
    setEditing(null);
    onRefresh();
  }

  async function removeItem(id: number) {
    if (!confirm("هل تريد حذف هذا المشروع من معرض الأعمال؟")) return;
    await fetch(`/api/portfolio/${id}`, { method: "DELETE" });
    onRefresh();
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <p className="font-body text-body-sm text-on-surface-secondary">
          إضافة وتعديل مشاريع ونماذج معرض الأعمال
        </p>
        <button
          type="button"
          onClick={() =>
            setEditing({
              title: "",
              category: "channel",
              summary: "",
              description: "",
              materials: "",
              lighting: "",
              location: "جدة، السعودية",
              image_url: "/images/portfolio-restaurant.jpg",
            })
          }
          className="bg-accent hover:bg-accent-hover text-on-accent px-4 py-2 rounded font-label text-label-md inline-flex items-center gap-1.5"
        >
          <span className="material-symbols-outlined text-body-lg">add</span>
          <span>إضافة عمل جديد</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((item) => (
          <div
            key={item.id}
            className="bg-surface border border-border rounded-md overflow-hidden flex flex-col"
          >
            <img src={item.image_url} alt={item.title} className="w-full h-40 object-cover" />
            <div className="p-4 flex flex-col gap-2 flex-1 justify-between">
              <div>
                <span className="font-label text-label-sm text-accent">{item.category_label}</span>
                <h3 className="font-title text-title-md text-primary mt-0.5">{item.title}</h3>
                <p className="font-body text-body-sm text-on-surface-secondary mt-1 line-clamp-2">
                  {item.summary}
                </p>
              </div>
              <div className="flex items-center gap-2 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setEditing(item)}
                  className="flex-1 bg-primary text-on-primary py-1.5 rounded font-label text-label-sm"
                >
                  تعديل
                </button>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  className="px-3 py-1.5 rounded bg-error-soft text-error font-label text-label-sm"
                >
                  حذف
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-primary-dark/60 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSave}
            className="bg-surface border border-border rounded-md w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h3 className="font-headline text-headline-sm text-primary">
                {editing.id ? "تعديل المشروع" : "إضافة عمل جديد لمعرض الأعمال"}
              </h3>
              <button type="button" onClick={() => setEditing(null)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-primary">عنوان العمل *</span>
                <input
                  required
                  value={editing.title || ""}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="rounded bg-surface-secondary border border-border px-3 py-2 text-body-sm"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-primary">التصنيف</span>
                <select
                  value={editing.category || "channel"}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  className="rounded bg-surface-secondary border border-border px-3 py-2 text-body-sm"
                >
                  <option value="channel">الحروف البارزة</option>
                  <option value="signs">لوحات المحلات</option>
                  <option value="cladding">الكلادنج</option>
                  <option value="fencing">تسوير المشاريع</option>
                  <option value="printing">الطباعة والاستيكرات</option>
                  <option value="decor">الديكورات</option>
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-primary">الخامات المستخدمة</span>
                <input
                  value={editing.materials || ""}
                  onChange={(e) => setEditing({ ...editing, materials: e.target.value })}
                  placeholder="ستانلس ستيل + كلادنج"
                  className="rounded bg-surface-secondary border border-border px-3 py-2 text-body-sm"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-primary">نوع الإضاءة</span>
                <input
                  value={editing.lighting || ""}
                  onChange={(e) => setEditing({ ...editing, lighting: e.target.value })}
                  placeholder="LED خلفية دافئة"
                  className="rounded bg-surface-secondary border border-border px-3 py-2 text-body-sm"
                />
              </label>
              <label className="flex flex-col gap-1 md:col-span-2">
                <span className="font-label text-label-md text-primary">ملخص سريع</span>
                <input
                  value={editing.summary || ""}
                  onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
                  className="rounded bg-surface-secondary border border-border px-3 py-2 text-body-sm"
                />
              </label>
              <label className="flex flex-col gap-1 md:col-span-2">
                <span className="font-label text-label-md text-primary">التفاصيل الكاملة</span>
                <textarea
                  rows={3}
                  value={editing.description || ""}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="rounded bg-surface-secondary border border-border px-3 py-2 text-body-sm"
                />
              </label>
              <label className="flex flex-col gap-1 md:col-span-2">
                <span className="font-label text-label-md text-primary">صورة العمل</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setUploading(true);
                    const url = await uploadImageFile(file);
                    if (url) setEditing({ ...editing, image_url: url, gallery: [url] });
                    setUploading(false);
                  }}
                  className="text-body-sm"
                />
                {uploading && <span className="text-label-sm text-accent">جاري الرفع...</span>}
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-border">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded border border-border text-primary font-label text-label-md"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={saving}
                className="bg-accent hover:bg-accent-hover text-on-accent px-5 py-2 rounded font-label text-label-md"
              >
                {saving ? "جاري الحفظ..." : "حفظ العمل"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

/* ==================== BLOG MANAGER ==================== */
export function BlogManager({
  posts,
  onRefresh,
}: {
  posts: BlogPost[];
  onRefresh: () => void;
}) {
  const [editing, setEditing] = useState<Partial<BlogPost> | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing?.title) return;
    setSaving(true);
    if (editing.id) {
      await fetch(`/api/blog/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
    } else {
      await fetch("/api/blog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
    }
    setSaving(false);
    setEditing(null);
    onRefresh();
  }

  async function removePost(id: number) {
    if (!confirm("هل تريد حذف هذا المقال؟")) return;
    await fetch(`/api/blog/${id}`, { method: "DELETE" });
    onRefresh();
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <p className="font-body text-body-sm text-on-surface-secondary">
          كتابة ونشر مقالات المدونة لتحسين ظهور اللقطة في محركات البحث
        </p>
        <button
          type="button"
          onClick={() =>
            setEditing({
              title: "",
              category: "لوحات المحلات",
              excerpt: "",
              content: "",
              image_url: "/images/blog-shop-sign.jpg",
              is_published: 1,
            })
          }
          className="bg-accent hover:bg-accent-hover text-on-accent px-4 py-2 rounded font-label text-label-md inline-flex items-center gap-1.5"
        >
          <span className="material-symbols-outlined text-body-lg">edit_note</span>
          <span>مقال جديد</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {posts.map((post) => (
          <div
            key={post.id}
            className="bg-surface border border-border rounded-md overflow-hidden flex flex-col"
          >
            <img src={post.image_url} alt={post.title} className="w-full h-40 object-cover" />
            <div className="p-4 flex flex-col gap-2 flex-1 justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-sm text-accent">{post.category}</span>
                  <span
                    className={`px-2 py-0.5 rounded text-label-sm border ${
                      post.is_published
                        ? "bg-success-soft text-success border-success/30"
                        : "bg-surface-secondary text-on-surface-secondary border-border"
                    }`}
                  >
                    {post.is_published ? "منشور" : "مسودة"}
                  </span>
                </div>
                <h3 className="font-title text-title-md text-primary mt-1">{post.title}</h3>
                <p className="font-body text-body-sm text-on-surface-secondary mt-1 line-clamp-2">
                  {post.excerpt}
                </p>
              </div>
              <div className="flex items-center gap-2 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setEditing(post)}
                  className="flex-1 bg-primary text-on-primary py-1.5 rounded font-label text-label-sm"
                >
                  تعديل
                </button>
                <button
                  type="button"
                  onClick={() => removePost(post.id)}
                  className="px-3 py-1.5 rounded bg-error-soft text-error font-label text-label-sm"
                >
                  حذف
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-primary-dark/60 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSave}
            className="bg-surface border border-border rounded-md w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h3 className="font-headline text-headline-sm text-primary">
                {editing.id ? "تعديل المقال" : "إنشاء مقال جديد"}
              </h3>
              <button type="button" onClick={() => setEditing(null)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-primary">عنوان المقال *</span>
              <input
                required
                value={editing.title || ""}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="rounded bg-surface-secondary border border-border px-3 py-2 text-body-sm"
              />
            </label>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-primary">التصنيف</span>
                <input
                  value={editing.category || ""}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  className="rounded bg-surface-secondary border border-border px-3 py-2 text-body-sm"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-primary">حالة النشر</span>
                <select
                  value={editing.is_published ?? 1}
                  onChange={(e) =>
                    setEditing({ ...editing, is_published: Number(e.target.value) })
                  }
                  className="rounded bg-surface-secondary border border-border px-3 py-2 text-body-sm"
                >
                  <option value={1}>منشور على الموقع</option>
                  <option value={0}>مسودة (مخفي)</option>
                </select>
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-primary">مقتطف تعريفي</span>
              <textarea
                rows={2}
                value={editing.excerpt || ""}
                onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
                className="rounded bg-surface-secondary border border-border px-3 py-2 text-body-sm"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-primary">
                محتوى المقال (استخدم ## للعناوين الفرعية)
              </span>
              <textarea
                rows={7}
                value={editing.content || ""}
                onChange={(e) => setEditing({ ...editing, content: e.target.value })}
                className="rounded bg-surface-secondary border border-border px-3 py-2 text-body-sm"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-primary">صورة المقال</span>
              <input
                type="file"
                accept="image/*"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setUploading(true);
                  const url = await uploadImageFile(file);
                  if (url) setEditing({ ...editing, image_url: url });
                  setUploading(false);
                }}
                className="text-body-sm"
              />
              {uploading && <span className="text-label-sm text-accent">جاري الرفع...</span>}
            </label>

            <div className="flex justify-end gap-2 pt-3 border-t border-border">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded border border-border text-primary font-label text-label-md"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={saving}
                className="bg-accent hover:bg-accent-hover text-on-accent px-5 py-2 rounded font-label text-label-md"
              >
                {saving ? "جاري الحفظ..." : "حفظ المقال"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

/* ==================== FAQS & TESTIMONIALS ==================== */
export function FaqsAndTestimonialsManager({
  faqs,
  testimonials,
  settings,
  onRefresh,
}: {
  faqs: FaqItem[];
  testimonials: TestimonialItem[];
  settings: SiteSettings | null;
  onRefresh: () => void;
}) {
  const [qText, setQText] = useState("");
  const [aText, setAText] = useState("");
  const [clientName, setClientName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [rating, setRating] = useState(5);
  const [reviewContent, setReviewContent] = useState("");

  async function addFaq(e: React.FormEvent) {
    e.preventDefault();
    if (!qText.trim() || !aText.trim()) return;
    await fetch("/api/faqs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: qText, answer: aText }),
    });
    setQText("");
    setAText("");
    onRefresh();
  }

  async function deleteFaq(id: number) {
    await fetch(`/api/faqs/${id}`, { method: "DELETE" });
    onRefresh();
  }

  async function addTestimonial(e: React.FormEvent) {
    e.preventDefault();
    if (!clientName.trim() || !reviewContent.trim()) return;
    await fetch("/api/testimonials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        client_name: clientName,
        business_name: businessName,
        rating,
        content: reviewContent,
        is_published: 1,
      }),
    });
    setClientName("");
    setBusinessName("");
    setReviewContent("");
    onRefresh();
  }

  async function toggleTestimonialsVisibility() {
    const next = settings?.show_testimonials === "1" ? "0" : "1";
    await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ show_testimonials: next }),
    });
    onRefresh();
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* FAQs Column */}
      <div className="bg-surface border border-border rounded-md p-6 flex flex-col gap-5">
        <h3 className="font-headline text-headline-sm text-primary pb-3 border-b border-border">
          إدارة الأسئلة الشائعة ({faqs.length})
        </h3>
        <form onSubmit={addFaq} className="flex flex-col gap-3 bg-surface-secondary p-4 rounded border border-border">
          <input
            required
            value={qText}
            onChange={(e) => setQText(e.target.value)}
            placeholder="السؤال..."
            className="rounded bg-surface border border-border px-3 py-2 text-body-sm"
          />
          <textarea
            required
            rows={2}
            value={aText}
            onChange={(e) => setAText(e.target.value)}
            placeholder="الإجابة..."
            className="rounded bg-surface border border-border px-3 py-2 text-body-sm"
          />
          <button
            type="submit"
            className="self-start bg-primary text-on-primary px-4 py-2 rounded font-label text-label-sm"
          >
            إضافة سؤال
          </button>
        </form>

        <div className="flex flex-col gap-3">
          {faqs.map((f) => (
            <div
              key={f.id}
              className="border border-border rounded p-4 flex items-start justify-between gap-3"
            >
              <div>
                <p className="font-title text-title-md text-primary">{f.question}</p>
                <p className="font-body text-body-sm text-on-surface-secondary mt-1">
                  {f.answer}
                </p>
              </div>
              <button
                type="button"
                onClick={() => deleteFaq(f.id)}
                className="text-error hover:bg-error-soft p-1.5 rounded shrink-0"
              >
                <span className="material-symbols-outlined text-body-lg">delete</span>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Testimonials Column */}
      <div className="bg-surface border border-border rounded-md p-6 flex flex-col gap-5">
        <div className="flex items-center justify-between pb-3 border-b border-border gap-3">
          <h3 className="font-headline text-headline-sm text-primary">
            آراء العملاء الموثقة ({testimonials.length})
          </h3>
          <button
            type="button"
            onClick={toggleTestimonialsVisibility}
            className={`px-3 py-1.5 rounded font-label text-label-sm border ${
              settings?.show_testimonials === "1"
                ? "bg-success-soft text-success border-success/30"
                : "bg-surface-secondary text-on-surface-secondary border-border"
            }`}
          >
            {settings?.show_testimonials === "1"
              ? "القسم ظاهر بالموقع"
              : "القسم مخفي حتى النشر"}
          </button>
        </div>

        <form
          onSubmit={addTestimonial}
          className="flex flex-col gap-3 bg-surface-secondary p-4 rounded border border-border"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              required
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="اسم العميل الموثق"
              className="rounded bg-surface border border-border px-3 py-2 text-body-sm"
            />
            <input
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="اسم النشاط (اختياري)"
              className="rounded bg-surface border border-border px-3 py-2 text-body-sm"
            />
          </div>
          <select
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
            className="rounded bg-surface border border-border px-3 py-2 text-body-sm"
          >
            <option value={5}>5 نجوم</option>
            <option value={4}>4 نجوم</option>
            <option value={3}>3 نجوم</option>
          </select>
          <textarea
            required
            rows={2}
            value={reviewContent}
            onChange={(e) => setReviewContent(e.target.value)}
            placeholder="نص التقييم الموثق من خرائط جوجل..."
            className="rounded bg-surface border border-border px-3 py-2 text-body-sm"
          />
          <button
            type="submit"
            className="self-start bg-accent text-on-accent px-4 py-2 rounded font-label text-label-sm"
          >
            إضافة تقييم موثق
          </button>
        </form>

        <div className="flex flex-col gap-3">
          {testimonials.length === 0 ? (
            <p className="text-body-sm text-on-surface-secondary text-center py-6">
              لا توجد تقييمات مضافة بعد (وفقًا لسياسة اللقطة بعدم إضافة تقييمات وهمية).
            </p>
          ) : (
            testimonials.map((t) => (
              <div
                key={t.id}
                className="border border-border rounded p-4 flex items-start justify-between gap-3"
              >
                <div>
                  <p className="font-title text-title-md text-primary">
                    {t.client_name}{" "}
                    {t.business_name && (
                      <span className="font-body text-label-sm text-on-surface-secondary">
                        — {t.business_name}
                      </span>
                    )}
                  </p>
                  <p className="font-body text-body-sm text-on-surface-secondary mt-1">
                    {t.content}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`/api/testimonials/${t.id}`, { method: "DELETE" });
                    onRefresh();
                  }}
                  className="text-error hover:bg-error-soft p-1.5 rounded shrink-0"
                >
                  <span className="material-symbols-outlined text-body-lg">delete</span>
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
