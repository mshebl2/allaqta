"use client";

import { useRef, useState } from "react";
import { MapPinIcon, PhoneCallIcon, WhatsAppIcon } from "./ModernIcons";

const TOPICS = [
  "استفسار عام",
  "طلب معاينة موقع في جدة",
  "تجديد واجهة محل قديمة",
  "صيانة لوحة أو إضاءة LED",
  "مشروع مقاولات وتسوير",
];

const CONTACT_METHODS = [
  { id: "whatsapp", label: "واتساب", desc: "أسرع تواصل" },
  { id: "phone", label: "اتصال هاتفي", desc: "مكالمة مباشرة" },
  { id: "email", label: "البريد الإلكتروني", desc: "رد مكتوب" },
];

export function ContactForm({ whatsapp = "966541780761" }: { whatsapp?: string }) {
  const [subject, setSubject] = useState(TOPICS[0]);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("");
  const [email, setEmail] = useState("");
  const [preferredContact, setPreferredContact] = useState("whatsapp");
  const [message, setMessage] = useState("");
  const [attachmentUrl, setAttachmentUrl] = useState("");
  const [attachmentName, setAttachmentName] = useState("");
  const [uploading, setUploading] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState<{
    id: number;
    fullName: string;
    subject: string;
    message: string;
  } | null>(null);

  const fileRef = useRef<HTMLInputElement>(null);

  async function handleFileUpload(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        setAttachmentUrl(data.url);
        setAttachmentName(data.name || file.name);
      } else {
        setError(data.error || "تعذر رفع المرفق");
      }
    } catch {
      setError("حدث خطأ أثناء رفع الملف");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const cleanPhone = phone.replace(/\s+/g, "");
    if (!fullName.trim()) {
      setError("يرجى إدخال الاسم الكامل.");
      return;
    }
    if (cleanPhone.length < 9) {
      setError("يرجى إدخال رقم جوال سعودي صحيح (مثال: 05XXXXXXXX).");
      return;
    }
    if (message.trim().length < 8) {
      setError("يرجى كتابة تفاصيل استفسارك بشكل واضح.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          phone: cleanPhone,
          email,
          subject,
          preferredContact,
          district,
          attachmentUrl,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "تعذر إرسال الرسالة");
      } else {
        setSubmitted({
          id: data.id,
          fullName,
          subject,
          message,
        });
        setFullName("");
        setPhone("");
        setDistrict("");
        setEmail("");
        setMessage("");
        setAttachmentUrl("");
        setAttachmentName("");
      }
    } catch {
      setError("حدث خطأ في الاتصال بالخادم، يرجى المحاولة مرة أخرى.");
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    const waText = encodeURIComponent(
      `السلام عليكم فريق اللقطة، أرسلت رسالة رقم #${submitted.id} بخصوص (${submitted.subject}) — الاسم: ${submitted.fullName}\n${submitted.message}`
    );
    return (
      <div className="lg:col-span-6 bg-surface border border-border rounded-md p-7 flex flex-col justify-between gap-6 animate-fade-in-up">
        <div className="flex flex-col items-center text-center gap-3 py-4">
          <div className="w-14 h-14 rounded-full bg-success-soft text-success border border-success/30 flex items-center justify-center">
            <span className="material-symbols-outlined text-headline-md">check_circle</span>
          </div>
          <span className="font-mono text-label-md bg-primary-soft text-primary px-3 py-1 rounded">
            مرجع الرسالة: #MSG-{submitted.id}
          </span>
          <h2 className="font-headline text-headline-sm text-primary">
            تم استلام رسالتك بنجاح يا {submitted.fullName}
          </h2>
          <p className="font-body text-body-md text-on-surface-secondary max-w-md">
            وصلت رسالتك إلى فريق اللقطة في جدة وسنتواصل معك في أقرب وقت عبر وسيلتك المفضلة.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-border">
          <a
            href={`https://wa.me/${whatsapp}?text=${waText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white py-3 px-4 rounded-md font-label text-label-md transition-colors"
          >
            <WhatsAppIcon className="w-5 h-5" />
            <span>متابعة فورية عبر واتساب</span>
          </a>
          <button
            type="button"
            onClick={() => setSubmitted(null)}
            className="bg-surface-secondary hover:bg-border border border-border text-primary py-3 px-5 rounded-md font-label text-label-md transition-colors"
          >
            إرسال رسالة أخرى
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="lg:col-span-6 bg-surface border border-border rounded-md overflow-hidden flex flex-col"
      noValidate
    >
      {/* Form Header Bar */}
      <div className="bg-primary text-on-primary px-6 py-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="font-headline text-title-lg text-on-primary">أرسل رسالة لفريق اللقطة</h2>
          <p className="font-body text-label-sm text-primary-soft mt-0.5">
            نستقبل استفساراتكم وطلبات المعاينة في جميع أحياء جدة
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 bg-white/10 border border-white/15 px-2.5 py-1 rounded text-label-sm text-on-primary shrink-0">
          <span className="w-2 h-2 rounded-full bg-[#25D366] animate-pulse" />
          <span>متاح الآن</span>
        </span>
      </div>

      <div className="p-6 flex flex-col gap-5">
        {/* Interactive Topic Chips */}
        <div className="flex flex-col gap-2">
          <span className="font-label text-label-md text-primary">موضوع التواصل</span>
          <div className="flex flex-wrap gap-2">
            {TOPICS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setSubject(t)}
                className={`px-3 py-1.5 rounded font-label text-label-sm border transition-all duration-150 ${
                  subject === t
                    ? "bg-primary text-on-primary border-primary"
                    : "bg-surface-secondary text-primary border-border hover:border-primary"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Name & Phone */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-primary">
              الاسم الكامل <span className="text-accent">*</span>
            </span>
            <div className="relative flex items-center">
              <span
                className="material-symbols-outlined absolute right-3 text-on-surface-secondary text-title-lg pointer-events-none"
                aria-hidden="true"
              >
                person
              </span>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                placeholder="مثال: عبدالله الغامدي"
                className="w-full rounded bg-surface-secondary border border-border pr-10 pl-3 py-2.5 text-body-md text-on-surface text-right focus:bg-surface focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
              />
            </div>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-primary">
              رقم الجوال <span className="text-accent">*</span>
            </span>
            <div className="flex items-stretch rounded overflow-hidden border border-border bg-surface-secondary focus-within:bg-surface focus-within:border-primary focus-within:ring-1 focus-within:ring-primary transition-colors">
              <div className="flex items-center justify-center px-3 bg-primary/5 border-l border-border text-primary font-mono text-label-md shrink-0" dir="ltr">
                +966
              </div>
              <input
                type="tel"
                inputMode="numeric"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                placeholder="05XXXXXXXX"
                className="w-full bg-transparent border-0 px-3 py-2.5 font-mono text-body-md text-on-surface text-right focus:ring-0"
              />
            </div>
          </label>
        </div>

        {/* District & Email */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-primary">الحي في جدة — اختياري</span>
            <div className="relative flex items-center">
              <MapPinIcon className="w-4 h-4 absolute right-3 text-on-surface-secondary pointer-events-none" />
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="مثال: حي الروضة / التحلية"
                className="w-full rounded bg-surface-secondary border border-border pr-9 pl-3 py-2.5 text-body-md text-on-surface text-right focus:bg-surface focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
              />
            </div>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-primary">البريد الإلكتروني — اختياري</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              className="w-full rounded bg-surface-secondary border border-border px-3 py-2.5 text-body-md text-on-surface text-right focus:bg-surface focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
            />
          </label>
        </div>

        {/* Preferred Contact Channel */}
        <div className="flex flex-col gap-2">
          <span className="font-label text-label-md text-primary">وسيلة التواصل المفضلة</span>
          <div className="grid grid-cols-3 gap-2.5">
            {CONTACT_METHODS.map((m) => {
              const active = preferredContact === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPreferredContact(m.id)}
                  className={`p-2.5 rounded border text-right flex flex-col gap-0.5 transition-all ${
                    active
                      ? "bg-primary-soft border-primary text-primary"
                      : "bg-surface-secondary border-border text-on-surface-secondary hover:border-primary"
                  }`}
                >
                  <span className="font-label text-label-md font-semibold flex items-center gap-1.5">
                    {m.id === "whatsapp" && <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />}
                    {m.id === "phone" && <PhoneCallIcon className="w-4 h-4 text-accent" />}
                    {m.id === "email" && (
                      <span className="material-symbols-outlined text-body-md text-primary">mail</span>
                    )}
                    <span>{m.label}</span>
                  </span>
                  <span className="font-body text-[11px] opacity-80">{m.desc}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Message Textarea + Live Counter */}
        <label className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-primary">
              تفاصيل رسالتك أو استفسارك <span className="text-accent">*</span>
            </span>
            <span className="font-mono text-label-sm text-on-surface-secondary tabular-nums">
              {message.length} / 600
            </span>
          </div>
          <textarea
            rows={4}
            maxLength={600}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
            placeholder="اكتب نوع اللوحة أو الواجهة المطلوبة، المقاس التقريبي، أو أي سؤال تود طرحه..."
            className="w-full rounded bg-surface-secondary border border-border px-3.5 py-2.5 text-body-md text-on-surface text-right focus:bg-surface focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
          />
        </label>

        {/* Optional Quick Photo/File Attachment */}
        <div className="flex items-center justify-between gap-3 bg-surface-secondary border border-dashed border-border hover:border-primary rounded p-3 transition-colors">
          <input
            ref={fileRef}
            type="file"
            accept="image/*,.pdf"
            className="hidden"
            onChange={(e) => handleFileUpload(e.target.files?.[0])}
          />
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="material-symbols-outlined text-primary text-headline-sm shrink-0">
              attach_file
            </span>
            <div className="min-w-0">
              <p className="font-label text-label-md text-primary truncate">
                {attachmentName ? attachmentName : "إرفاق صورة للواجهة أو تصميم (اختياري)"}
              </p>
              <p className="font-body text-label-sm text-on-surface-secondary">
                {uploading ? "جاري الرفع..." : "PNG, JPG, PDF — حتى 10MB"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="bg-surface hover:bg-border border border-border text-primary px-3.5 py-1.5 rounded font-label text-label-sm shrink-0 transition-colors"
          >
            {attachmentUrl ? "تغيير الملف" : "اختيار ملف"}
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded p-3.5 text-body-sm border bg-error-soft text-error border-error"
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 bg-accent hover:bg-accent-hover disabled:opacity-60 text-on-accent py-3.5 rounded-md font-label text-label-lg transition-all duration-150 hover:-translate-y-0.5"
        >
          <span>{loading ? "جاري إرسال الرسالة..." : "إرسال الرسالة الآن"}</span>
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            send
          </span>
        </button>
      </div>
    </form>
  );
}
