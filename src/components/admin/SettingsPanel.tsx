"use client";

import { useState } from "react";
import type { SiteSettings } from "@/lib/types";

export function SettingsPanel({
  settings,
  onRefresh,
}: {
  settings: SiteSettings;
  onRefresh: () => void;
}) {
  const [form, setForm] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pwMsg, setPwMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    if (res.ok) {
      setMsg("تم حفظ إعدادات الموقع وتحديث الصفحات المباشرة بنجاح.");
      onRefresh();
    }
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwMsg(null);
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json();
    if (!res.ok) {
      setPwMsg({ type: "err", text: data.error || "تعذر تحديث كلمة المرور" });
    } else {
      setPwMsg({ type: "ok", text: data.message });
      setCurrentPassword("");
      setNewPassword("");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <form
        onSubmit={saveSettings}
        className="bg-surface border border-border rounded-md p-6 flex flex-col gap-5"
      >
        <div className="pb-3 border-b border-border">
          <h3 className="font-headline text-headline-sm text-primary">
            إعدادات الهوية ومعلومات التواصل
          </h3>
          <p className="font-body text-body-sm text-on-surface-secondary mt-1">
            أي تعديل هنا ينعكس فورًا على الشريط العلوي والتذييل والصفحة الرئيسية وصفحة اتصل بنا
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-primary">رقم الجوال للاتصال</span>
            <input
              dir="ltr"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="rounded bg-surface-secondary border border-border px-3 py-2 font-mono text-body-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-primary">رقم الواتساب (بدون +)</span>
            <input
              dir="ltr"
              value={form.whatsapp}
              onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
              className="rounded bg-surface-secondary border border-border px-3 py-2 font-mono text-body-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-primary">المدينة / نطاق الخدمة</span>
            <input
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="rounded bg-surface-secondary border border-border px-3 py-2 text-body-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-primary">رابط خرائط جوجل</span>
            <input
              dir="ltr"
              value={form.maps_url}
              onChange={(e) => setForm({ ...form, maps_url: e.target.value })}
              className="rounded bg-surface-secondary border border-border px-3 py-2 font-mono text-body-sm"
            />
          </label>
          <label className="flex flex-col gap-1 md:col-span-2">
            <span className="font-label text-label-md text-primary">رابط تضمين خرائط جوجل (Embed iframe src)</span>
            <input
              dir="ltr"
              value={form.maps_embed_url || ""}
              onChange={(e) => setForm({ ...form, maps_embed_url: e.target.value })}
              className="rounded bg-surface-secondary border border-border px-3 py-2 font-mono text-body-sm"
            />
          </label>
          <label className="flex flex-col gap-1 md:col-span-2">
            <span className="font-label text-label-md text-primary">العنوان الرئيسي في الهيرو (H1)</span>
            <input
              value={form.hero_title}
              onChange={(e) => setForm({ ...form, hero_title: e.target.value })}
              className="rounded bg-surface-secondary border border-border px-3 py-2 text-body-sm"
            />
          </label>
          <label className="flex flex-col gap-1 md:col-span-2">
            <span className="font-label text-label-md text-primary">العنوان الفرعي في الهيرو</span>
            <input
              value={form.hero_subtitle}
              onChange={(e) => setForm({ ...form, hero_subtitle: e.target.value })}
              className="rounded bg-surface-secondary border border-border px-3 py-2 text-body-sm"
            />
          </label>
          <label className="flex flex-col gap-1 md:col-span-2">
            <span className="font-label text-label-md text-primary">وصف الهيرو</span>
            <textarea
              rows={2}
              value={form.hero_description}
              onChange={(e) => setForm({ ...form, hero_description: e.target.value })}
              className="rounded bg-surface-secondary border border-border px-3 py-2 text-body-sm"
            />
          </label>
          <label className="flex flex-col gap-1 md:col-span-2">
            <span className="font-label text-label-md text-primary">نص حقوق النشر بالتذييل</span>
            <input
              value={form.footer_copyright}
              onChange={(e) => setForm({ ...form, footer_copyright: e.target.value })}
              className="rounded bg-surface-secondary border border-border px-3 py-2 text-body-sm"
            />
          </label>
        </div>

        {msg && (
          <div className="bg-success-soft border border-success text-success rounded p-3 text-body-sm">
            {msg}
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="bg-accent hover:bg-accent-hover text-on-accent px-6 py-2.5 rounded font-label text-label-md"
          >
            {saving ? "جاري الحفظ..." : "حفظ إعدادات الموقع"}
          </button>
        </div>
      </form>

      {/* Password Update */}
      <form
        onSubmit={changePassword}
        className="bg-surface border border-border rounded-md p-6 flex flex-col gap-4 max-w-xl"
      >
        <h3 className="font-headline text-headline-sm text-primary pb-2 border-b border-border">
          تغيير كلمة مرور المدير
        </h3>
        <input
          type="password"
          required
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          placeholder="كلمة المرور الحالية"
          className="rounded bg-surface-secondary border border-border px-3 py-2 text-body-sm"
        />
        <input
          type="password"
          required
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="كلمة المرور الجديدة (6 أحرف فأكثر)"
          className="rounded bg-surface-secondary border border-border px-3 py-2 text-body-sm"
        />
        {pwMsg && (
          <div
            className={`rounded p-3 text-body-sm border ${
              pwMsg.type === "ok"
                ? "bg-success-soft text-success border-success"
                : "bg-error-soft text-error border-error"
            }`}
          >
            {pwMsg.text}
          </div>
        )}
        <button
          type="submit"
          className="self-start bg-primary hover:bg-primary-dark text-on-primary px-5 py-2.5 rounded font-label text-label-md"
        >
          تحديث كلمة المرور
        </button>
      </form>
    </div>
  );
}
