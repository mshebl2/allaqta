"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { ServiceItem } from "@/lib/types";
import { PhoneCallIcon, WhatsAppIcon } from "./ModernIcons";

interface UploadedFile {
  url: string;
  name: string;
}

const JEDDAH_DISTRICTS = [
  "حي الروضة",
  "التحلية",
  "حي السلامة",
  "حي الحمراء",
  "حي الشاطئ",
  "حي الصفا",
  "أبحر الشمالية",
  "وسط جدة",
];

const LIGHTING_OPTIONS = [
  "إضاءة أمامية LED",
  "إضاءة خلفية (هالة Halo)",
  "إضاءة أمامية وخلفية معًا",
  "إضاءة خطية مدمجة",
  "بدون إضاءة",
];

const MATERIAL_OPTIONS = [
  "ستانلس ستيل",
  "أكريليك مضيء",
  "كلادنج ألمنيوم",
  "سمنت بورد",
  "نحاس / ذهبي",
  "زنكور / حديد",
];

const BUDGET_RANGES = [
  "أقل من 3,000 ريال",
  "3,000 – 8,000 ريال",
  "8,000 – 20,000 ريال",
  "أكثر من 20,000 ريال",
  "حسب المعاينة والمقاسات",
];

const TRACK_STAGES = [
  { key: "new", label: "تم الاستلام" },
  { key: "contacted", label: "تم التواصل" },
  { key: "quoted", label: "تم التسعير" },
  { key: "in_progress", label: "قيد التنفيذ" },
  { key: "completed", label: "مكتمل" },
];

export function FullQuoteForm({
  services,
  whatsapp = "966541780761",
  phoneNumber = "0541780761",
  defaultService = "",
}: {
  services: ServiceItem[];
  whatsapp?: string;
  phoneNumber?: string;
  defaultService?: string;
}) {
  const [mode, setMode] = useState<"wizard" | "track">("wizard");
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Step 1
  const [serviceType, setServiceType] = useState(defaultService || services[0]?.title || "");
  const [businessType, setBusinessType] = useState("");
  const [location, setLocation] = useState("");

  // Step 2
  const [widthM, setWidthM] = useState("");
  const [heightM, setHeightM] = useState("");
  const [lighting, setLighting] = useState(LIGHTING_OPTIONS[0]);
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>(["أكريليك مضيء"]);
  const [details, setDetails] = useState("");
  const [sitePhotos, setSitePhotos] = useState<UploadedFile[]>([]);
  const [designFiles, setDesignFiles] = useState<UploadedFile[]>([]);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingDesign, setUploadingDesign] = useState(false);

  // Step 3
  const [fullName, setFullName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [budget, setBudget] = useState(BUDGET_RANGES[4]);
  const [accepted, setAccepted] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [createdQuote, setCreatedQuote] = useState<{
    id: number;
    fullName: string;
    serviceType: string;
    location: string;
    dimensions: string;
  } | null>(null);

  // Track order state
  const [trackId, setTrackId] = useState("");
  const [trackPhone, setTrackPhone] = useState("");
  const [tracking, setTracking] = useState(false);
  const [trackError, setTrackError] = useState("");
  const [trackedQuote, setTrackedQuote] = useState<{
    id: number;
    full_name: string;
    service_type: string;
    location: string;
    dimensions: string;
    status: string;
    created_at: string;
  } | null>(null);

  const photoInputRef = useRef<HTMLInputElement>(null);
  const designInputRef = useRef<HTMLInputElement>(null);

  const area =
    Number(widthM) > 0 && Number(heightM) > 0
      ? (Number(widthM) * Number(heightM)).toFixed(2)
      : null;

  const computedDimensions =
    widthM || heightM
      ? `العرض ${widthM || "؟"} م × الارتفاع ${heightM || "؟"} م${area ? ` (${area} م²)` : ""}`
      : "";

  function toggleMaterial(m: string) {
    setSelectedMaterials((prev) =>
      prev.includes(m) ? prev.filter((item) => item !== m) : [...prev, m]
    );
  }

  async function uploadFiles(files: FileList | null, target: "photos" | "designs") {
    if (!files || files.length === 0) return;
    if (target === "photos") setUploadingPhoto(true);
    else setUploadingDesign(true);

    try {
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const data = await res.json();
        if (res.ok && data.url) {
          if (target === "photos") {
            setSitePhotos((prev) => [...prev, { url: data.url, name: data.name || file.name }]);
          } else {
            setDesignFiles((prev) => [...prev, { url: data.url, name: data.name || file.name }]);
          }
        } else {
          setError(data.error || "تعذر رفع الملف");
        }
      }
    } catch {
      setError("حدث خطأ أثناء رفع الملف");
    } finally {
      if (target === "photos") setUploadingPhoto(false);
      else setUploadingDesign(false);
    }
  }

  function goNext() {
    setError("");
    if (step === 1) {
      if (!serviceType) {
        setError("يرجى اختيار نوع الخدمة المطلوبة.");
        return;
      }
      if (!location.trim()) {
        setError("يرجى تحديد الحي أو موقع المشروع في جدة.");
        return;
      }
      setStep(2);
    } else if (step === 2) {
      setStep(3);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!fullName.trim() || phone.replace(/\s+/g, "").length < 9) {
      setError("يرجى إدخال الاسم الكامل ورقم الجوال السعودي بشكل صحيح.");
      return;
    }
    if (!accepted) {
      setError("يرجى الموافقة على سياسة الخصوصية.");
      return;
    }

    const combinedDetails = [
      lighting ? `الإضاءة: ${lighting}` : "",
      selectedMaterials.length > 0 ? `الخامات المفضلة: ${selectedMaterials.join("، ")}` : "",
      details.trim(),
    ]
      .filter(Boolean)
      .join(" | ");

    setSubmitting(true);
    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          companyName,
          phone: phone.replace(/\s+/g, ""),
          email,
          serviceType,
          businessType,
          location,
          dimensions: computedDimensions,
          budget,
          details: combinedDetails,
          sitePhotos: sitePhotos.map((f) => f.url),
          designFiles: designFiles.map((f) => f.url),
          source: "full_quote_wizard",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "تعذر إرسال الطلب");
      } else {
        setCreatedQuote({
          id: data.id,
          fullName,
          serviceType,
          location,
          dimensions: computedDimensions,
        });
      }
    } catch {
      setError("تعذر الاتصال بالخادم، يرجى المحاولة مرة أخرى.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleTrack(e: React.FormEvent) {
    e.preventDefault();
    setTrackError("");
    setTrackedQuote(null);
    if (!trackId.trim() || trackPhone.trim().length < 4) {
      setTrackError("يرجى إدخال رقم الطلب ورقم الجوال المسجل.");
      return;
    }
    setTracking(true);
    try {
      const res = await fetch(
        `/api/quotes/track?id=${encodeURIComponent(trackId)}&phone=${encodeURIComponent(trackPhone)}`
      );
      const data = await res.json();
      if (!res.ok) {
        setTrackError(data.error || "لم يتم العثور على الطلب");
      } else {
        setTrackedQuote(data.quote);
      }
    } catch {
      setTrackError("تعذر الاتصال بالخادم.");
    } finally {
      setTracking(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Top Mode Switcher: New Smart Quote vs Track Existing Quote */}
      <div className="bg-surface border border-border rounded-md p-2 inline-flex self-start gap-2">
        <button
          type="button"
          onClick={() => setMode("wizard")}
          className={`px-5 py-2.5 rounded font-label text-label-md transition-colors ${
            mode === "wizard"
              ? "bg-primary text-on-primary"
              : "text-primary hover:bg-surface-secondary"
          }`}
        >
          منصة تسعير مشروع جديد
        </button>
        <button
          type="button"
          onClick={() => setMode("track")}
          className={`px-5 py-2.5 rounded font-label text-label-md transition-colors inline-flex items-center gap-1.5 ${
            mode === "track"
              ? "bg-primary text-on-primary"
              : "text-primary hover:bg-surface-secondary"
          }`}
        >
          <span className="material-symbols-outlined text-body-lg">track_changes</span>
          <span>تتبع حالة طلبك</span>
        </button>
      </div>

      {mode === "track" ? (
        <div className="bg-surface border border-border rounded-md p-6 lg:p-8 flex flex-col gap-6">
          <div>
            <h2 className="font-headline text-headline-sm text-primary">
              تتبع حالة طلب عرض السعر والتنفيذ
            </h2>
            <p className="font-body text-body-sm text-on-surface-secondary mt-1">
              أدخل رقم الطلب الذي وصلك بعد الإرسال ورقم الجوال المسجل لمعرفة المرحلة الحالية مباشرة.
            </p>
          </div>

          <form onSubmit={handleTrack} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <label className="md:col-span-4 flex flex-col gap-1.5">
              <span className="font-label text-label-md text-primary">رقم الطلب</span>
              <input
                type="text"
                value={trackId}
                onChange={(e) => setTrackId(e.target.value)}
                placeholder="مثال: 1 أو LQ-1"
                className="rounded bg-surface-secondary border border-border px-3.5 py-2.5 font-mono text-body-md text-right"
              />
            </label>
            <label className="md:col-span-5 flex flex-col gap-1.5">
              <span className="font-label text-label-md text-primary">رقم الجوال المسجل</span>
              <input
                type="tel"
                inputMode="numeric"
                value={trackPhone}
                onChange={(e) => setTrackPhone(e.target.value)}
                placeholder="05XXXXXXXX"
                className="rounded bg-surface-secondary border border-border px-3.5 py-2.5 font-mono text-body-md text-right"
              />
            </label>
            <div className="md:col-span-3">
              <button
                type="submit"
                disabled={tracking}
                className="w-full bg-accent hover:bg-accent-hover text-on-accent py-2.5 rounded font-label text-label-lg transition-colors"
              >
                {tracking ? "جاري البحث..." : "استعلام عن الطلب"}
              </button>
            </div>
          </form>

          {trackError && (
            <div className="bg-error-soft border border-error text-error rounded p-3.5 text-body-sm">
              {trackError}
            </div>
          )}

          {trackedQuote && (
            <div className="bg-surface-secondary border border-border rounded-md p-6 flex flex-col gap-6 animate-fade-in-up">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border">
                <div>
                  <span className="font-mono text-label-sm text-accent">
                    طلب رقم #LQ-{trackedQuote.id}
                  </span>
                  <h3 className="font-title text-title-lg text-primary mt-0.5">
                    {trackedQuote.service_type} — {trackedQuote.full_name}
                  </h3>
                  <p className="font-body text-body-sm text-on-surface-secondary">
                    {trackedQuote.location}
                    {trackedQuote.dimensions ? ` • ${trackedQuote.dimensions}` : ""}
                  </p>
                </div>
                <span className="font-mono text-label-sm text-on-surface-secondary">
                  تاريخ الطلب: {trackedQuote.created_at.slice(0, 10)}
                </span>
              </div>

              {/* 5-Stage Visual Progress */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {TRACK_STAGES.map((stage, idx) => {
                  const currentIdx = TRACK_STAGES.findIndex(
                    (s) => s.key === trackedQuote.status
                  );
                  const reached = currentIdx >= idx;
                  const isCurrent = currentIdx === idx;
                  return (
                    <div
                      key={stage.key}
                      className={`p-3 rounded border text-center flex flex-col items-center gap-1.5 ${
                        isCurrent
                          ? "bg-primary text-on-primary border-primary"
                          : reached
                          ? "bg-success-soft text-success border-success/40"
                          : "bg-surface text-on-surface-secondary border-border"
                      }`}
                    >
                      <span className="font-mono text-label-sm font-bold">0{idx + 1}</span>
                      <span className="font-label text-label-sm">{stage.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      ) : createdQuote ? (
        /* Rich Success Screen */
        <div className="bg-surface border border-border rounded-md p-8 flex flex-col items-center text-center gap-5 animate-fade-in-up">
          <div className="w-16 h-16 rounded-full bg-success-soft text-success border border-success/30 flex items-center justify-center">
            <span className="material-symbols-outlined text-display-lg-mobile">verified</span>
          </div>
          <span className="font-mono text-title-md bg-primary text-on-primary px-4 py-1.5 rounded">
            رقم تتبع الطلب: #LQ-{createdQuote.id}
          </span>
          <h2 className="font-headline text-headline-md text-primary">
            تم تسجيل طلبك بنجاح يا {createdQuote.fullName}
          </h2>
          <p className="font-body text-body-md text-on-surface-secondary max-w-xl">
            تم استلام تفاصيل مشروع ({createdQuote.serviceType}) في ({createdQuote.location}) بنجاح.
            احتفظ برقم الطلب لمتابعة حالة التسعير والتنفيذ في أي وقت.
          </p>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <a
              href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(
                `السلام عليكم فريق اللقطة، أرسلت طلب عرض سعر رقم #LQ-${createdQuote.id}\nالخدمة: ${createdQuote.serviceType}\nالموقع: ${createdQuote.location}\n${
                  createdQuote.dimensions ? `المقاسات: ${createdQuote.dimensions}` : ""
                }`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white px-6 py-3 rounded-md font-label text-label-lg transition-colors"
            >
              <WhatsAppIcon className="w-5 h-5" />
              <span>إرسال ملخص الطلب عبر واتساب</span>
            </a>
            <button
              type="button"
              onClick={() => {
                setTrackId(String(createdQuote.id));
                setTrackPhone(phone);
                setMode("track");
              }}
              className="bg-primary hover:bg-primary-dark text-on-primary px-6 py-3 rounded-md font-label text-label-lg transition-colors"
            >
              تتبع طلبي الآن
            </button>
          </div>
        </div>
      ) : (
        /* 3-Step Visual Wizard + Live Summary Sidebar */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Wizard Form Column */}
          <div className="lg:col-span-8 bg-surface border border-border rounded-md overflow-hidden">
            {/* Step Progress Header */}
            <div className="bg-primary text-on-primary p-5 grid grid-cols-3 gap-3">
              {[
                { num: 1, title: "الخدمة والموقع" },
                { num: 2, title: "المقاسات والخامات" },
                { num: 3, title: "بيانات التواصل" },
              ].map((s) => (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => s.num < step && setStep(s.num as 1 | 2 | 3)}
                  className={`flex items-center gap-2.5 p-2.5 rounded text-right transition-colors ${
                    step === s.num
                      ? "bg-accent text-on-accent"
                      : step > s.num
                      ? "bg-white/15 text-on-primary"
                      : "bg-primary-dark/60 text-primary-soft/70"
                  }`}
                >
                  <span className="w-7 h-7 rounded bg-white/20 flex items-center justify-center font-mono text-label-md shrink-0">
                    {step > s.num ? "✓" : s.num}
                  </span>
                  <span className="font-label text-label-sm sm:text-label-md truncate">
                    {s.title}
                  </span>
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="p-6 lg:p-8 flex flex-col gap-6" noValidate>
              {/* STEP 1 */}
              {step === 1 && (
                <div className="flex flex-col gap-6 animate-fade-in-up">
                  <div className="flex flex-col gap-2.5">
                    <span className="font-title text-title-md text-primary">
                      1. اختر نوع الخدمة المطلوبة *
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {services.map((srv) => {
                        const active = serviceType === srv.title;
                        return (
                          <button
                            key={srv.id}
                            type="button"
                            onClick={() => setServiceType(srv.title)}
                            className={`group rounded-md overflow-hidden border-2 text-right transition-all ${
                              active
                                ? "border-accent ring-1 ring-accent"
                                : "border-border hover:border-primary"
                            }`}
                          >
                            <div className="h-24 overflow-hidden relative">
                              <img
                                src={srv.image_url}
                                alt={srv.title}
                                className="w-full h-full object-cover"
                              />
                              {active && (
                                <span className="absolute top-2 left-2 w-6 h-6 rounded-full bg-accent text-on-accent flex items-center justify-center text-label-sm font-bold">
                                  ✓
                                </span>
                              )}
                            </div>
                            <div className="p-2.5 bg-surface">
                              <span className="font-label text-label-sm text-primary font-semibold block truncate">
                                {srv.title}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-label-md text-primary">
                        موقع المشروع في جدة *
                      </span>
                      <input
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="اكتب اسم الحي أو الشارع..."
                        className="rounded bg-surface-secondary border border-border px-3.5 py-2.5 text-body-md text-right focus:bg-surface focus:border-primary"
                      />
                    </label>
                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-label-md text-primary">نوع النشاط التجاري</span>
                      <input
                        type="text"
                        value={businessType}
                        onChange={(e) => setBusinessType(e.target.value)}
                        placeholder="مثال: مطعم، كافيه، صيدلية، معرض..."
                        className="rounded bg-surface-secondary border border-border px-3.5 py-2.5 text-body-md text-right focus:bg-surface focus:border-primary"
                      />
                    </label>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {JEDDAH_DISTRICTS.map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setLocation(`${d}، جدة`)}
                        className={`px-3 py-1 rounded text-label-sm font-label border transition-colors ${
                          location.includes(d)
                            ? "bg-primary text-on-primary border-primary"
                            : "bg-surface-secondary text-primary border-border hover:border-primary"
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 2 */}
              {step === 2 && (
                <div className="flex flex-col gap-6 animate-fade-in-up">
                  {/* Live Area Calculator */}
                  <div className="bg-surface-secondary border border-border rounded-md p-4 flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-title text-title-md text-primary">
                        حاسبة المقاسات التقريبية (بالمتر)
                      </span>
                      {area && (
                        <span className="bg-primary text-on-primary font-mono text-label-md px-3 py-1 rounded">
                          المساحة: {area} م²
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-label-sm text-on-surface-secondary">
                          العرض (متر)
                        </span>
                        <input
                          type="number"
                          step="0.1"
                          min="0"
                          value={widthM}
                          onChange={(e) => setWidthM(e.target.value)}
                          placeholder="مثال: 6"
                          className="rounded bg-surface border border-border px-3 py-2 font-mono text-body-md text-right"
                        />
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-label-sm text-on-surface-secondary">
                          الارتفاع (متر)
                        </span>
                        <input
                          type="number"
                          step="0.1"
                          min="0"
                          value={heightM}
                          onChange={(e) => setHeightM(e.target.value)}
                          placeholder="مثال: 1.5"
                          className="rounded bg-surface border border-border px-3 py-2 font-mono text-body-md text-right"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Lighting Style */}
                  <div className="flex flex-col gap-2">
                    <span className="font-label text-label-md text-primary">نوع الإضاءة المفضل</span>
                    <div className="flex flex-wrap gap-2">
                      {LIGHTING_OPTIONS.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setLighting(opt)}
                          className={`px-3.5 py-2 rounded font-label text-label-sm border transition-colors ${
                            lighting === opt
                              ? "bg-primary text-on-primary border-primary"
                              : "bg-surface-secondary text-primary border-border hover:border-primary"
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Materials Multi-Select */}
                  <div className="flex flex-col gap-2">
                    <span className="font-label text-label-md text-primary">
                      الخامات المطلوبة (يمكنك اختيار أكثر من خامة)
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {MATERIAL_OPTIONS.map((mat) => {
                        const active = selectedMaterials.includes(mat);
                        return (
                          <button
                            key={mat}
                            type="button"
                            onClick={() => toggleMaterial(mat)}
                            className={`px-3.5 py-2 rounded font-label text-label-sm border transition-colors ${
                              active
                                ? "bg-accent text-on-accent border-accent"
                                : "bg-surface-secondary text-primary border-border hover:border-primary"
                            }`}
                          >
                            {active ? `✓ ${mat}` : mat}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Drag & Drop Uploads */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div
                      onClick={() => photoInputRef.current?.click()}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        uploadFiles(e.dataTransfer.files, "photos");
                      }}
                      className="cursor-pointer border-2 border-dashed border-border hover:border-primary rounded-md p-5 text-center bg-surface-secondary flex flex-col items-center gap-1.5 transition-colors"
                    >
                      <input
                        ref={photoInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={(e) => uploadFiles(e.target.files, "photos")}
                      />
                      <span className="material-symbols-outlined text-headline-sm text-primary">
                        add_photo_alternate
                      </span>
                      <span className="font-label text-label-md text-primary">
                        {uploadingPhoto ? "جاري الرفع..." : "رفع صور الموقع الحالي"}
                      </span>
                      <span className="font-body text-label-sm text-on-surface-secondary">
                        اسحب الصور هنا أو اضغط للاختيار
                      </span>
                      {sitePhotos.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-2 justify-center">
                          {sitePhotos.map((f) => (
                            <img
                              key={f.url}
                              src={f.url}
                              alt={f.name}
                              className="w-12 h-12 rounded object-cover border border-border"
                            />
                          ))}
                        </div>
                      )}
                    </div>

                    <div
                      onClick={() => designInputRef.current?.click()}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        uploadFiles(e.dataTransfer.files, "designs");
                      }}
                      className="cursor-pointer border-2 border-dashed border-border hover:border-primary rounded-md p-5 text-center bg-surface-secondary flex flex-col items-center gap-1.5 transition-colors"
                    >
                      <input
                        ref={designInputRef}
                        type="file"
                        accept=".pdf,.ai,.png,.jpg,.jpeg,.webp,.svg"
                        multiple
                        className="hidden"
                        onChange={(e) => uploadFiles(e.target.files, "designs")}
                      />
                      <span className="material-symbols-outlined text-headline-sm text-primary">
                        upload_file
                      </span>
                      <span className="font-label text-label-md text-primary">
                        {uploadingDesign ? "جاري الرفع..." : "رفع الشعار أو ملف التصميم"}
                      </span>
                      <span className="font-body text-label-sm text-on-surface-secondary">
                        PDF, AI, PNG, JPG
                      </span>
                      {designFiles.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-2 justify-center">
                          {designFiles.map((f) => (
                            <span
                              key={f.url}
                              className="bg-surface border border-border px-2 py-0.5 rounded text-[11px] text-primary"
                            >
                              {f.name}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-primary">ملاحظات إضافية</span>
                    <textarea
                      rows={2}
                      value={details}
                      onChange={(e) => setDetails(e.target.value)}
                      placeholder="أي تفاصيل حول ارتفاع التركيب أو موعد الافتتاح..."
                      className="rounded bg-surface-secondary border border-border px-3.5 py-2.5 text-body-md text-right"
                    />
                  </label>
                </div>
              )}

              {/* STEP 3 */}
              {step === 3 && (
                <div className="flex flex-col gap-5 animate-fade-in-up">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-label-md text-primary">
                        الاسم الكامل <span className="text-accent">*</span>
                      </span>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="أدخل اسمك الكامل"
                        className="rounded bg-surface-secondary border border-border px-3.5 py-2.5 text-body-md text-right focus:bg-surface focus:border-primary"
                      />
                    </label>

                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-label-md text-primary">
                        رقم الجوال <span className="text-accent">*</span>
                      </span>
                      <div className="flex items-stretch rounded overflow-hidden border border-border bg-surface-secondary focus-within:bg-surface focus-within:border-primary">
                        <div
                          className="flex items-center px-3 bg-primary/5 border-l border-border font-mono text-label-md text-primary"
                          dir="ltr"
                        >
                          +966
                        </div>
                        <input
                          type="tel"
                          required
                          inputMode="numeric"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="05XXXXXXXX"
                          className="w-full bg-transparent border-0 px-3 py-2.5 font-mono text-body-md text-right focus:ring-0"
                        />
                      </div>
                    </label>

                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-label-md text-primary">
                        اسم الشركة أو المحل
                      </span>
                      <input
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="اختياري"
                        className="rounded bg-surface-secondary border border-border px-3.5 py-2.5 text-body-md text-right"
                      />
                    </label>

                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-label-md text-primary">
                        البريد الإلكتروني — اختياري
                      </span>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@example.com"
                        className="rounded bg-surface-secondary border border-border px-3.5 py-2.5 text-body-md text-right"
                      />
                    </label>
                  </div>

                  <div className="flex flex-col gap-2">
                    <span className="font-label text-label-md text-primary">
                      الميزانية التقريبية (اختياري)
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {BUDGET_RANGES.map((b) => (
                        <button
                          key={b}
                          type="button"
                          onClick={() => setBudget(b)}
                          className={`px-3 py-1.5 rounded font-label text-label-sm border transition-colors ${
                            budget === b
                              ? "bg-primary text-on-primary border-primary"
                              : "bg-surface-secondary text-primary border-border hover:border-primary"
                          }`}
                        >
                          {b}
                        </button>
                      ))}
                    </div>
                  </div>

                  <label className="flex items-center gap-2.5 cursor-pointer pt-2">
                    <input
                      type="checkbox"
                      checked={accepted}
                      onChange={(e) => setAccepted(e.target.checked)}
                      className="rounded border-border text-accent focus:ring-primary"
                    />
                    <span className="font-body text-body-sm text-on-surface-secondary">
                      أوافق على{" "}
                      <Link href="/privacy-policy" className="text-primary underline">
                        سياسة الخصوصية
                      </Link>{" "}
                      ومعالجة بيانات الطلب.
                    </span>
                  </label>
                </div>
              )}

              {error && (
                <div className="rounded p-3.5 text-body-sm border bg-error-soft text-error border-error">
                  {error}
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex items-center justify-between gap-3 pt-4 border-t border-border">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3)}
                    className="px-5 py-2.5 rounded border border-border bg-surface-secondary hover:bg-border text-primary font-label text-label-md transition-colors"
                  >
                    السابق
                  </button>
                ) : (
                  <div />
                )}

                {step < 3 ? (
                  <button
                    type="button"
                    onClick={goNext}
                    className="bg-primary hover:bg-primary-dark text-on-primary px-7 py-2.5 rounded font-label text-label-lg transition-colors"
                  >
                    الخطوة التالية
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={submitting}
                    className="bg-accent hover:bg-accent-hover disabled:opacity-60 text-on-accent px-8 py-3 rounded font-label text-label-lg transition-colors"
                  >
                    {submitting ? "جاري تسجيل الطلب..." : "إرسال طلب عرض السعر"}
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Live Summary Sidebar */}
          <aside className="lg:col-span-4 bg-surface border border-border rounded-md p-6 flex flex-col gap-4 sticky top-24">
            <h3 className="font-title text-title-lg text-primary pb-3 border-b border-border">
              ملخص مشروعك المباشر
            </h3>

            <div className="flex flex-col gap-3 text-body-sm">
              <div className="flex justify-between gap-2">
                <span className="text-on-surface-secondary">الخدمة:</span>
                <span className="font-semibold text-primary text-left">{serviceType || "—"}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-on-surface-secondary">الموقع:</span>
                <span className="font-semibold text-primary text-left">{location || "لم يحدد بعد"}</span>
              </div>
              {businessType && (
                <div className="flex justify-between gap-2">
                  <span className="text-on-surface-secondary">النشاط:</span>
                  <span className="text-primary text-left">{businessType}</span>
                </div>
              )}
              <div className="flex justify-between gap-2">
                <span className="text-on-surface-secondary">المقاسات:</span>
                <span className="font-mono text-primary text-left">
                  {computedDimensions || "عند المعاينة"}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-on-surface-secondary">الإضاءة:</span>
                <span className="text-primary text-left">{lighting}</span>
              </div>
              {selectedMaterials.length > 0 && (
                <div className="flex flex-col gap-1.5 pt-2 border-t border-border">
                  <span className="text-on-surface-secondary">الخامات المختارة:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedMaterials.map((m) => (
                      <span
                        key={m}
                        className="bg-surface-secondary border border-border px-2 py-0.5 rounded text-label-sm text-primary"
                      >
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <div className="flex justify-between gap-2 pt-2 border-t border-border">
                <span className="text-on-surface-secondary">المرفقات:</span>
                <span className="font-mono text-primary">
                  {sitePhotos.length + designFiles.length} ملف
                </span>
              </div>
            </div>

            <div className="mt-2 pt-4 border-t border-border flex flex-col gap-2.5">
              <span className="font-label text-label-sm text-on-surface-secondary">
                تفضل الاستشارة الفورية؟
              </span>
              <a
                href={`https://wa.me/${whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white py-2.5 rounded font-label text-label-md transition-colors"
              >
                <WhatsAppIcon className="w-5 h-5" />
                <span>تواصل واتساب مباشر</span>
              </a>
              <a
                href={`tel:${phoneNumber}`}
                className="w-full inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-on-primary py-2.5 rounded font-label text-label-md transition-colors"
              >
                <PhoneCallIcon className="w-4 h-4" />
                <span dir="ltr" className="font-mono tabular-nums">
                  {phoneNumber}
                </span>
              </a>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
