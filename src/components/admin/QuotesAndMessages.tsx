"use client";

import { useState } from "react";
import type { ContactMessage, QuoteRequest } from "@/lib/types";

export const QUOTE_STATUS_MAP: Record<
  QuoteRequest["status"],
  { label: string; badge: string }
> = {
  new: { label: "جديد", badge: "bg-accent-soft text-accent border-accent/30" },
  contacted: { label: "تم التواصل", badge: "bg-primary-soft text-primary border-primary/20" },
  quoted: { label: "تم التسعير", badge: "bg-warning-soft text-warning border-warning/30" },
  in_progress: { label: "قيد التنفيذ", badge: "bg-primary text-on-primary border-primary" },
  completed: { label: "مكتمل", badge: "bg-success-soft text-success border-success/30" },
  archived: { label: "مؤرشف", badge: "bg-surface-secondary text-on-surface-secondary border-border" },
};

export const MSG_STATUS_MAP: Record<
  ContactMessage["status"],
  { label: string; badge: string }
> = {
  unread: { label: "غير مقروء", badge: "bg-accent-soft text-accent border-accent/30" },
  read: { label: "مقروء", badge: "bg-surface-secondary text-on-surface-secondary border-border" },
  replied: { label: "تم الرد", badge: "bg-success-soft text-success border-success/30" },
};

export function formatSaudiWhatsapp(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("05")) return `966${digits.slice(1)}`;
  if (digits.startsWith("5") && digits.length === 9) return `966${digits}`;
  return digits;
}

export function QuotesPanel({
  quotes,
  onRefresh,
}: {
  quotes: QuoteRequest[];
  onRefresh: () => void;
}) {
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<QuoteRequest | null>(null);
  const [notes, setNotes] = useState("");
  const [statusVal, setStatusVal] = useState<QuoteRequest["status"]>("new");
  const [saving, setSaving] = useState(false);

  const filtered = quotes.filter((q) => {
    const matchStatus = statusFilter === "all" || q.status === statusFilter;
    const s = search.trim().toLowerCase();
    const matchSearch =
      !s ||
      q.full_name.toLowerCase().includes(s) ||
      q.phone.includes(s) ||
      q.location.toLowerCase().includes(s) ||
      q.service_type.toLowerCase().includes(s) ||
      q.company_name.toLowerCase().includes(s);
    return matchStatus && matchSearch;
  });

  function openQuote(q: QuoteRequest) {
    setSelected(q);
    setNotes(q.admin_notes || "");
    setStatusVal(q.status);
  }

  async function saveQuoteChanges() {
    if (!selected) return;
    setSaving(true);
    await fetch(`/api/quotes/${selected.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: statusVal, admin_notes: notes }),
    });
    setSaving(false);
    setSelected(null);
    onRefresh();
  }

  async function deleteQuote(id: number) {
    if (!confirm("هل أنت متأكد من حذف هذا الطلب نهائيًا؟")) return;
    await fetch(`/api/quotes/${id}`, { method: "DELETE" });
    if (selected?.id === id) setSelected(null);
    onRefresh();
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Filters & Search */}
      <div className="bg-surface border border-border rounded-md p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "all", label: `الكل (${quotes.length})` },
            { id: "new", label: "جديد" },
            { id: "contacted", label: "تم التواصل" },
            { id: "quoted", label: "تم التسعير" },
            { id: "in_progress", label: "قيد التنفيذ" },
            { id: "completed", label: "مكتمل" },
            { id: "archived", label: "مؤرشف" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded font-label text-label-md transition-colors ${
                statusFilter === tab.id
                  ? "bg-primary text-on-primary"
                  : "bg-surface-secondary text-primary hover:bg-border"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <span className="material-symbols-outlined absolute right-3 top-2.5 text-on-surface-secondary">
            search
          </span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="بحث بالاسم، الجوال، الخدمة، الحي..."
            className="w-full rounded bg-surface-secondary border border-border pr-10 pl-3 py-2 text-body-sm"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-surface border border-border rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead className="bg-surface-secondary border-b border-border font-label text-label-md text-primary">
              <tr>
                <th className="py-3.5 px-4">#</th>
                <th className="py-3.5 px-4">العميل</th>
                <th className="py-3.5 px-4">رقم الجوال</th>
                <th className="py-3.5 px-4">الخدمة المطلوبة</th>
                <th className="py-3.5 px-4">الموقع</th>
                <th className="py-3.5 px-4">الحالة</th>
                <th className="py-3.5 px-4">التاريخ</th>
                <th className="py-3.5 px-4">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border font-body text-body-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-on-surface-secondary">
                    لا توجد طلبات مطابقة حاليًا
                  </td>
                </tr>
              ) : (
                filtered.map((q) => {
                  const st = QUOTE_STATUS_MAP[q.status] || QUOTE_STATUS_MAP.new;
                  return (
                    <tr key={q.id} className="hover:bg-surface-secondary/60 transition-colors">
                      <td className="py-3.5 px-4 font-mono tabular-nums text-on-surface-secondary">
                        #{q.id}
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-primary">{q.full_name}</p>
                        {q.company_name && (
                          <p className="text-label-sm text-on-surface-secondary">
                            {q.company_name}
                          </p>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-mono tabular-nums" dir="ltr">
                        <a href={`tel:${q.phone}`} className="text-primary hover:underline">
                          {q.phone}
                        </a>
                      </td>
                      <td className="py-3.5 px-4 text-primary">{q.service_type}</td>
                      <td className="py-3.5 px-4 text-on-surface-secondary">{q.location}</td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex px-2.5 py-1 rounded border text-label-sm font-label ${st.badge}`}
                        >
                          {st.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-label-sm text-on-surface-secondary tabular-nums">
                        {q.created_at.slice(0, 10)}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openQuote(q)}
                            className="bg-primary hover:bg-primary-dark text-on-primary px-3 py-1.5 rounded font-label text-label-sm"
                          >
                            عرض وإدارة
                          </button>
                          <a
                            href={`https://wa.me/${formatSaudiWhatsapp(q.phone)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="تواصل واتساب"
                            className="w-8 h-8 rounded bg-success-soft text-success border border-success/30 flex items-center justify-center hover:bg-success hover:text-on-success transition-colors"
                          >
                            <span className="material-symbols-outlined text-body-md">chat</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => deleteQuote(q.id)}
                            title="حذف"
                            className="w-8 h-8 rounded bg-error-soft text-error border border-error/20 flex items-center justify-center hover:bg-error hover:text-on-error transition-colors"
                          >
                            <span className="material-symbols-outlined text-body-md">delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quote Details Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-primary-dark/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-surface border border-border rounded-md w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between pb-4 border-b border-border">
              <div>
                <h3 className="font-headline text-headline-sm text-primary">
                  تفاصيل طلب عرض السعر #{selected.id}
                </h3>
                <p className="font-mono text-label-sm text-on-surface-secondary">
                  {selected.created_at} — المصدر: {selected.source}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="w-9 h-9 rounded border border-border flex items-center justify-center text-primary hover:bg-surface-secondary"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-surface-secondary border border-border rounded p-4 text-body-sm">
              <div>
                <span className="text-on-surface-secondary block text-label-sm">الاسم الكامل</span>
                <span className="font-semibold text-primary">{selected.full_name}</span>
              </div>
              <div>
                <span className="text-on-surface-secondary block text-label-sm">رقم الجوال</span>
                <span dir="ltr" className="font-mono font-semibold text-primary">
                  {selected.phone}
                </span>
              </div>
              <div>
                <span className="text-on-surface-secondary block text-label-sm">نوع الخدمة</span>
                <span className="font-semibold text-accent">{selected.service_type}</span>
              </div>
              <div>
                <span className="text-on-surface-secondary block text-label-sm">موقع المشروع</span>
                <span className="font-semibold text-primary">{selected.location}</span>
              </div>
              {selected.company_name && (
                <div>
                  <span className="text-on-surface-secondary block text-label-sm">الشركة / النشاط</span>
                  <span className="text-primary">{selected.company_name}</span>
                </div>
              )}
              {selected.business_type && (
                <div>
                  <span className="text-on-surface-secondary block text-label-sm">نوع النشاط</span>
                  <span className="text-primary">{selected.business_type}</span>
                </div>
              )}
              {selected.dimensions && (
                <div>
                  <span className="text-on-surface-secondary block text-label-sm">المقاسات التقريبية</span>
                  <span className="text-primary">{selected.dimensions}</span>
                </div>
              )}
              {selected.budget && (
                <div>
                  <span className="text-on-surface-secondary block text-label-sm">الميزانية المتوقعة</span>
                  <span className="text-primary">{selected.budget}</span>
                </div>
              )}
              {selected.email && (
                <div className="sm:col-span-2">
                  <span className="text-on-surface-secondary block text-label-sm">البريد الإلكتروني</span>
                  <span className="font-mono text-primary">{selected.email}</span>
                </div>
              )}
            </div>

            {selected.details && (
              <div>
                <span className="font-label text-label-md text-primary block mb-1">
                  تفاصيل المشروع:
                </span>
                <p className="bg-surface-secondary border border-border rounded p-3.5 text-body-sm text-on-surface">
                  {selected.details}
                </p>
              </div>
            )}

            {/* Uploaded Attachments */}
            {(selected.site_photos.length > 0 || selected.design_files.length > 0) && (
              <div className="flex flex-col gap-3">
                <span className="font-label text-label-md text-primary">المرفقات والملفات:</span>
                <div className="flex flex-wrap gap-2">
                  {selected.site_photos.map((url, idx) => (
                    <a
                      key={`p-${idx}`}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 bg-primary-soft text-primary border border-primary/20 px-3 py-1.5 rounded text-label-sm hover:underline"
                    >
                      <span className="material-symbols-outlined text-body-md">image</span>
                      <span>صورة الموقع {idx + 1}</span>
                    </a>
                  ))}
                  {selected.design_files.map((url, idx) => (
                    <a
                      key={`d-${idx}`}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 bg-accent-soft text-accent border border-accent/20 px-3 py-1.5 rounded text-label-sm hover:underline"
                    >
                      <span className="material-symbols-outlined text-body-md">description</span>
                      <span>ملف التصميم / الشعار {idx + 1}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Status & Internal Notes */}
            <div className="grid grid-cols-1 gap-4 pt-2 border-t border-border">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-primary">تحديث حالة الطلب</span>
                <select
                  value={statusVal}
                  onChange={(e) => setStatusVal(e.target.value as QuoteRequest["status"])}
                  className="rounded bg-surface-secondary border border-border px-3.5 py-2.5 text-body-md"
                >
                  <option value="new">جديد</option>
                  <option value="contacted">تم التواصل</option>
                  <option value="quoted">تم التسعير</option>
                  <option value="in_progress">قيد التنفيذ</option>
                  <option value="completed">مكتمل</option>
                  <option value="archived">مؤرشف</option>
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-primary">ملاحظات داخلية لفريق اللقطة</span>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="سجل تفاصيل التسعيرة أو موعد المعاينة..."
                  className="rounded bg-surface-secondary border border-border px-3.5 py-2.5 text-body-sm"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border">
              <div className="flex items-center gap-2">
                <a
                  href={`https://wa.me/${formatSaudiWhatsapp(selected.phone)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 bg-success text-on-success px-4 py-2 rounded font-label text-label-md"
                >
                  <span className="material-symbols-outlined text-body-md">chat</span>
                  <span>واتساب العميل</span>
                </a>
                <a
                  href={`tel:${selected.phone}`}
                  className="inline-flex items-center gap-1.5 bg-surface-secondary border border-border text-primary px-4 py-2 rounded font-label text-label-md"
                >
                  <span className="material-symbols-outlined text-body-md">call</span>
                  <span>اتصال</span>
                </a>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="px-4 py-2 rounded border border-border text-primary font-label text-label-md"
                >
                  إلغاء
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={saveQuoteChanges}
                  className="bg-accent hover:bg-accent-hover text-on-accent px-5 py-2 rounded font-label text-label-md"
                >
                  {saving ? "جاري الحفظ..." : "حفظ التحديثات"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function MessagesPanel({
  messages,
  onRefresh,
}: {
  messages: ContactMessage[];
  onRefresh: () => void;
}) {
  const [filter, setFilter] = useState("all");

  const filtered =
    filter === "all" ? messages : messages.filter((m) => m.status === filter);

  async function updateStatus(id: number, status: ContactMessage["status"]) {
    await fetch(`/api/messages/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    onRefresh();
  }

  async function removeMessage(id: number) {
    if (!confirm("هل تريد حذف هذه الرسالة؟")) return;
    await fetch(`/api/messages/${id}`, { method: "DELETE" });
    onRefresh();
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="bg-surface border border-border rounded-md p-4 flex flex-wrap gap-2">
        {[
          { id: "all", label: `الكل (${messages.length})` },
          { id: "unread", label: "غير مقروء" },
          { id: "read", label: "مقروء" },
          { id: "replied", label: "تم الرد" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setFilter(t.id)}
            className={`px-3.5 py-1.5 rounded font-label text-label-md ${
              filter === t.id
                ? "bg-primary text-on-primary"
                : "bg-surface-secondary text-primary hover:bg-border"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-surface border border-border rounded-md p-10 text-center text-on-surface-secondary">
          لا توجد رسائل تواصل حاليًا
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filtered.map((m) => {
            const st = MSG_STATUS_MAP[m.status] || MSG_STATUS_MAP.unread;
            return (
              <div
                key={m.id}
                className="bg-surface border border-border rounded-md p-5 flex flex-col gap-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="font-title text-title-md text-primary">{m.full_name}</span>
                    <span
                      className={`px-2.5 py-0.5 rounded border text-label-sm font-label ${st.badge}`}
                    >
                      {st.label}
                    </span>
                  </div>
                  <span className="font-mono text-label-sm text-on-surface-secondary tabular-nums">
                    {m.created_at}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-body-sm text-on-surface-secondary">
                  <span dir="ltr" className="font-mono text-primary font-semibold">
                    {m.phone}
                  </span>
                  {m.subject && (
                    <span className="bg-primary-soft text-primary px-2.5 py-0.5 rounded text-label-sm font-label">
                      {m.subject}
                    </span>
                  )}
                  {m.district && (
                    <span className="bg-surface-secondary border border-border px-2.5 py-0.5 rounded text-label-sm">
                      {m.district}
                    </span>
                  )}
                  {m.preferred_contact && (
                    <span className="text-label-sm">
                      التواصل المفضل:{" "}
                      <strong className="text-primary">
                        {m.preferred_contact === "whatsapp"
                          ? "واتساب"
                          : m.preferred_contact === "phone"
                          ? "اتصال هاتفي"
                          : "بريد إلكتروني"}
                      </strong>
                    </span>
                  )}
                  {m.email && <span className="font-mono">{m.email}</span>}
                </div>

                <p className="bg-surface-secondary border border-border rounded p-3.5 font-body text-body-sm text-on-surface">
                  {m.message}
                </p>

                {m.attachment_url && (
                  <a
                    href={m.attachment_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="self-start inline-flex items-center gap-1.5 bg-primary-soft text-primary border border-primary/20 px-3 py-1.5 rounded text-label-sm hover:underline"
                  >
                    <span className="material-symbols-outlined text-body-md">attach_file</span>
                    <span>معاينة الملف المرفق</span>
                  </a>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border">
                  <div className="flex flex-wrap gap-2">
                    {m.status === "unread" && (
                      <button
                        type="button"
                        onClick={() => updateStatus(m.id, "read")}
                        className="px-3 py-1.5 rounded bg-surface-secondary border border-border text-primary text-label-sm font-label hover:bg-border"
                      >
                        تعيين كمقروء
                      </button>
                    )}
                    {m.status !== "replied" && (
                      <button
                        type="button"
                        onClick={() => updateStatus(m.id, "replied")}
                        className="px-3 py-1.5 rounded bg-success-soft border border-success/30 text-success text-label-sm font-label"
                      >
                        تعيين كتم الرد
                      </button>
                    )}
                    <a
                      href={`https://wa.me/${formatSaudiWhatsapp(m.phone)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded bg-primary text-on-primary text-label-sm font-label"
                    >
                      رد عبر واتساب
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeMessage(m.id)}
                    className="px-3 py-1.5 rounded bg-error-soft text-error text-label-sm font-label"
                  >
                    حذف
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
