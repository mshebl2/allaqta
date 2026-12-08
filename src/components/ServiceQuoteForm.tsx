"use client";

import { useState } from "react";

export function ServiceQuoteForm({ serviceTitle }: { serviceTitle: string }) {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [details, setDetails] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus(null);
    if (!fullName.trim() || !phone.trim() || !location.trim()) {
      setStatus({ type: "error", text: "يرجى تعبئة الاسم ورقم الجوال وموقع المشروع." });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          phone,
          serviceType: serviceTitle,
          location,
          details,
          source: "service_page",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ type: "error", text: data.error || "تعذر إرسال الطلب" });
      } else {
        setStatus({
          type: "success",
          text: data.message || "تم استلام طلبك بنجاح، سيتواصل معك فريق اللقطة قريبًا.",
        });
        setFullName("");
        setPhone("");
        setLocation("");
        setDetails("");
      }
    } catch {
      setStatus({ type: "error", text: "تعذر الاتصال بالخادم." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="lg:col-span-7 bg-surface text-on-surface rounded-md p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
      noValidate
    >
      <input
        type="text"
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}
        required
        placeholder="الاسم الكامل *"
        className="rounded bg-surface-secondary border border-border px-3.5 py-2.5 text-body-md"
      />
      <input
        type="tel"
        inputMode="numeric"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        required
        placeholder="رقم الجوال *"
        className="rounded bg-surface-secondary border border-border px-3.5 py-2.5 font-mono text-body-md text-right"
      />
      <input
        type="text"
        value={location}
        onChange={(e) => setLocation(e.target.value)}
        required
        placeholder="موقع المشروع في جدة *"
        className="rounded bg-surface-secondary border border-border px-3.5 py-2.5 text-body-md md:col-span-2"
      />
      <input
        type="text"
        value={details}
        onChange={(e) => setDetails(e.target.value)}
        placeholder="المقاسات التقريبية أو تفاصيل إضافية..."
        className="rounded bg-surface-secondary border border-border px-3.5 py-2.5 text-body-md md:col-span-2"
      />
      {status && (
        <div
          role="status"
          className={`md:col-span-2 rounded p-3 text-body-sm border ${
            status.type === "success"
              ? "bg-success-soft text-success border-success"
              : "bg-error-soft text-error border-error"
          }`}
        >
          {status.text}
        </div>
      )}
      <button
        type="submit"
        disabled={loading}
        className="md:col-span-2 bg-accent hover:bg-accent-hover disabled:opacity-60 text-on-accent py-3 rounded font-label text-label-lg transition-colors"
      >
        {loading ? "جاري الإرسال..." : "إرسال الطلب"}
      </button>
    </form>
  );
}
