"use client";

import { useState } from "react";
import type { IndustryItem, SiteSettings } from "@/lib/types";
import {
  DEFAULT_HERO_SLIDES,
  DEFAULT_MEDIA_SETTINGS,
  DEFAULT_PROCESS_STEPS,
  DEFAULT_WHY_US,
  parseHeroSlides,
  parseProcessSteps,
  parseWhyUsItems,
  type HeroSlideItem,
  type ProcessStepItem,
  type WhyUsItem,
} from "@/lib/media-defaults";

async function uploadToCloud(file: File): Promise<string | null> {
  const fd = new FormData();
  fd.append("file", file);
  const res = await fetch("/api/upload", { method: "POST", body: fd });
  const data = await res.json();
  return res.ok && data.url ? data.url : null;
}

const SINGLE_IMAGE_SLOTS: Array<{
  key: keyof SiteSettings;
  label: string;
  location: string;
}> = [
  {
    key: "site_logo_url",
    label: "شعار الموقع الرسمي (Logo)",
    location: "الهيدر العلوي + الفوتر + قسم من نحن",
  },
  {
    key: "cta_banner_image_url",
    label: "خلفية البانر الختامي",
    location: "قسم «مشروعك يستحق واجهة تلفت الأنظار»",
  },
  {
    key: "services_cta_image_url",
    label: "صورة بطاقة «لديك مشروع خاص؟»",
    location: "قسم خدماتنا في الصفحة الرئيسية",
  },
  {
    key: "about_image_1_url",
    label: "صورة قسم من نحن (الصورة الكبرى)",
    location: "الصفحة الرئيسية + صفحة من نحن",
  },
  {
    key: "about_image_2_url",
    label: "صورة قسم من نحن (صورة الورشة)",
    location: "الصفحة الرئيسية + صفحة من نحن",
  },
  {
    key: "service_detail_banner_url",
    label: "صورة الورشة في صفحات تفاصيل الخدمات",
    location: "صفحات /services/[slug]",
  },
  {
    key: "about_badge_1_url",
    label: "صورة ميزة «التصميم والتصنيع»",
    location: "قسم من نحن — البطاقة 1",
  },
  {
    key: "about_badge_2_url",
    label: "صورة ميزة «التنفيذ والتركيب»",
    location: "قسم من نحن — البطاقة 2",
  },
  {
    key: "about_badge_3_url",
    label: "صورة ميزة «حلول مخصصة لكل نشاط»",
    location: "قسم من نحن — البطاقة 3",
  },
];

interface SiteMediaManagerProps {
  settings: SiteSettings;
  industries: IndustryItem[];
  onRefresh: () => void;
  onJumpTab: (tab: "services" | "portfolio" | "blog") => void;
}

export function SiteMediaManager({
  settings,
  industries,
  onRefresh,
  onJumpTab,
}: SiteMediaManagerProps) {
  const [section, setSection] = useState<
    "general" | "hero" | "why_us" | "process" | "industries"
  >("general");
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [singleUrls, setSingleUrls] = useState<Record<string, string>>(() => {
    const out: Record<string, string> = {};
    for (const slot of SINGLE_IMAGE_SLOTS) {
      out[slot.key] =
        (settings[slot.key] as string | undefined) ||
        DEFAULT_MEDIA_SETTINGS[slot.key] ||
        "";
    }
    return out;
  });

  const [heroSlides, setHeroSlides] = useState<HeroSlideItem[]>(() =>
    parseHeroSlides(settings)
  );
  const [whyUs, setWhyUs] = useState<WhyUsItem[]>(() => parseWhyUsItems(settings));
  const [processSteps, setProcessSteps] = useState<ProcessStepItem[]>(() =>
    parseProcessSteps(settings)
  );

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  }

  async function saveSettingsPatch(patch: Record<string, string>, successMsg: string) {
    setBusyKey("saving");
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (res.ok) {
        showToast(successMsg);
        onRefresh();
      } else {
        showToast("تعذر حفظ التغيير — يرجى التأكد من اتصال قاعدة البيانات.");
      }
    } finally {
      setBusyKey(null);
    }
  }

  async function handleSingleUpload(key: string, file: File) {
    setBusyKey(key);
    const url = await uploadToCloud(file);
    if (!url) {
      setBusyKey(null);
      showToast("تعذر رفع الصورة. يرجى المحاولة بصيغة JPG أو PNG أو WEBP.");
      return;
    }
    setSingleUrls((prev) => ({ ...prev, [key]: url }));
    await saveSettingsPatch({ [key]: url }, "تم رفع الصورة وتحديثها في الموقع فورًا.");
  }

  async function handleHeroUpload(idx: number, file: File) {
    setBusyKey(`hero-${idx}`);
    const url = await uploadToCloud(file);
    if (!url) {
      setBusyKey(null);
      showToast("تعذر رفع الصورة.");
      return;
    }
    const updated = heroSlides.map((s, i) => (i === idx ? { ...s, src: url } : s));
    setHeroSlides(updated);
    await saveSettingsPatch(
      { hero_slides_json: JSON.stringify(updated) },
      "تم تحديث صورة الشريحة في الواجهة الرئيسية."
    );
  }

  async function handleWhyUsUpload(idx: number, file: File) {
    setBusyKey(`why-${idx}`);
    const url = await uploadToCloud(file);
    if (!url) {
      setBusyKey(null);
      showToast("تعذر رفع الصورة.");
      return;
    }
    const updated = whyUs.map((w, i) => (i === idx ? { ...w, image: url } : w));
    setWhyUs(updated);
    await saveSettingsPatch(
      { why_us_images_json: JSON.stringify(updated) },
      "تم تحديث صورة البطاقة في قسم «لماذا اللقطة؟»."
    );
  }

  async function handleProcessUpload(idx: number, file: File) {
    setBusyKey(`proc-${idx}`);
    const url = await uploadToCloud(file);
    if (!url) {
      setBusyKey(null);
      showToast("تعذر رفع الصورة.");
      return;
    }
    const updated = processSteps.map((p, i) => (i === idx ? { ...p, image: url } : p));
    setProcessSteps(updated);
    await saveSettingsPatch(
      { process_images_json: JSON.stringify(updated) },
      "تم تحديث صورة المرحلة في قسم «كيف نعمل؟»."
    );
  }

  async function handleIndustryUpload(ind: IndustryItem, file: File) {
    setBusyKey(`ind-${ind.id}`);
    const url = await uploadToCloud(file);
    if (!url) {
      setBusyKey(null);
      showToast("تعذر رفع الصورة.");
      return;
    }
    const res = await fetch(`/api/industries/${ind.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image_url: url }),
    });
    setBusyKey(null);
    if (res.ok) {
      showToast(`تم تحديث صورة قطاع «${ind.name}» بنجاح.`);
      onRefresh();
    } else {
      showToast("تعذر حفظ صورة القطاع.");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Intro & Quick Jumps */}
      <div className="bg-surface border border-border rounded-md p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="font-headline text-title-lg text-primary">
            التحكم الكامل بجميع صور الموقع
          </h2>
          <p className="font-body text-body-sm text-on-surface-secondary mt-1">
            يمكنك استبدال أي صورة في الموقع مباشرة (تُرفع تلقائيًا إلى Cloudinary وتتحدث فورًا في الموقع).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onJumpTab("services")}
            className="px-3 py-1.5 rounded border border-border bg-surface-secondary hover:border-primary text-primary font-label text-label-sm transition-colors"
          >
            تغيير صور الخدمات ←
          </button>
          <button
            type="button"
            onClick={() => onJumpTab("portfolio")}
            className="px-3 py-1.5 rounded border border-border bg-surface-secondary hover:border-primary text-primary font-label text-label-sm transition-colors"
          >
            تغيير صور معرض الأعمال ←
          </button>
          <button
            type="button"
            onClick={() => onJumpTab("blog")}
            className="px-3 py-1.5 rounded border border-border bg-surface-secondary hover:border-primary text-primary font-label text-label-sm transition-colors"
          >
            تغيير صور المدونة ←
          </button>
        </div>
      </div>

      {toast && (
        <div className="bg-success-soft border border-success/30 text-success px-4 py-3 rounded-md font-label text-label-md flex items-center gap-2">
          <span className="material-symbols-outlined text-[20px]">check_circle</span>
          <span>{toast}</span>
        </div>
      )}

      {/* Sub-Section Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "general" as const, label: "الشعار والصور الرئيسية (9)" },
          { id: "hero" as const, label: `سلايدر الواجهة الرئيسية (${heroSlides.length})` },
          { id: "why_us" as const, label: `قسم لماذا اللقطة (${whyUs.length})` },
          { id: "process" as const, label: `صور كيف نعمل (${processSteps.length})` },
          { id: "industries" as const, label: `صور القطاعات (${industries.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSection(tab.id)}
            className={`px-4 py-2 rounded font-label text-label-md border transition-colors ${
              section === tab.id
                ? "bg-primary text-on-primary border-primary"
                : "bg-surface text-primary border-border hover:border-primary"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* SECTION 1: General & Logo */}
      {section === "general" && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {SINGLE_IMAGE_SLOTS.map((slot) => {
            const currentUrl = singleUrls[slot.key] || "";
            const isBusy = busyKey === slot.key;
            return (
              <div
                key={slot.key}
                className="bg-surface border border-border rounded-md overflow-hidden flex flex-col"
              >
                <div className="h-40 bg-surface-secondary flex items-center justify-center overflow-hidden border-b border-border">
                  <img
                    src={currentUrl}
                    alt={slot.label}
                    className={
                      slot.key === "site_logo_url"
                        ? "max-h-24 max-w-[80%] object-contain"
                        : "w-full h-full object-cover"
                    }
                  />
                </div>
                <div className="p-4 flex flex-col gap-3 flex-1 justify-between">
                  <div>
                    <h3 className="font-title text-title-md text-primary">{slot.label}</h3>
                    <p className="font-body text-label-sm text-on-surface-secondary mt-0.5">
                      {slot.location}
                    </p>
                  </div>
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <label className="flex-1 text-center cursor-pointer bg-accent hover:bg-accent-hover text-on-accent py-2 px-3 rounded font-label text-label-sm transition-colors">
                        {isBusy ? "جاري الرفع..." : "رفع صورة جديدة"}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          disabled={Boolean(busyKey)}
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleSingleUpload(slot.key, f);
                            e.target.value = "";
                          }}
                        />
                      </label>
                      <button
                        type="button"
                        disabled={Boolean(busyKey)}
                        onClick={() => {
                          const def = DEFAULT_MEDIA_SETTINGS[slot.key] || "";
                          setSingleUrls((prev) => ({ ...prev, [slot.key]: def }));
                          saveSettingsPatch({ [slot.key]: def }, "تمت استعادة الصورة الافتراضية.");
                        }}
                        className="px-3 py-2 rounded border border-border hover:border-primary text-on-surface-secondary hover:text-primary font-label text-label-sm"
                        title="استعادة الصورة الافتراضية"
                      >
                        افتراضي
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* SECTION 2: Hero Slider */}
      {section === "hero" && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-body text-body-sm text-on-surface-secondary">
              الصور المعروضة في خلفية الواجهة الرئيسية وشريط المعاينة المتحرك أسفلها.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setHeroSlides((prev) => [
                    ...prev,
                    {
                      src: "/images/real-work/work-25.jpg",
                      alt: "واجهة جديدة",
                      label: "نموذج واجهة جديدة",
                    },
                  ])
                }
                className="px-3.5 py-2 rounded border border-primary text-primary hover:bg-primary hover:text-on-primary font-label text-label-sm transition-colors"
              >
                + إضافة شريحة
              </button>
              <button
                type="button"
                disabled={Boolean(busyKey)}
                onClick={() =>
                  saveSettingsPatch(
                    { hero_slides_json: JSON.stringify(heroSlides) },
                    "تم حفظ شرائح الواجهة الرئيسية بنجاح."
                  )
                }
                className="px-4 py-2 rounded bg-accent hover:bg-accent-hover text-on-accent font-label text-label-sm transition-colors"
              >
                حفظ التعديلات
              </button>
              <button
                type="button"
                disabled={Boolean(busyKey)}
                onClick={() => {
                  setHeroSlides(DEFAULT_HERO_SLIDES);
                  saveSettingsPatch(
                    { hero_slides_json: JSON.stringify(DEFAULT_HERO_SLIDES) },
                    "تمت استعادة شرائح الواجهة الافتراضية."
                  );
                }}
                className="px-3 py-2 rounded border border-border text-on-surface-secondary hover:text-primary font-label text-label-sm"
              >
                استعادة الافتراضي
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {heroSlides.map((slide, idx) => (
              <div
                key={idx}
                className="bg-surface border border-border rounded-md overflow-hidden flex flex-col"
              >
                <div className="relative h-36 bg-surface-secondary">
                  <img
                    src={slide.src}
                    alt={slide.alt}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-2 right-2 bg-primary text-on-primary text-label-sm font-mono px-2 py-0.5 rounded">
                    #{idx + 1}
                  </span>
                </div>
                <div className="p-3.5 flex flex-col gap-2.5">
                  <input
                    type="text"
                    value={slide.label}
                    onChange={(e) => {
                      const val = e.target.value;
                      setHeroSlides((prev) =>
                        prev.map((s, i) => (i === idx ? { ...s, label: val, alt: val } : s))
                      );
                    }}
                    placeholder="عنوان الشريحة"
                    className="w-full border border-border rounded px-2.5 py-1.5 text-body-sm"
                  />
                  <div className="flex items-center gap-2">
                    <label className="flex-1 text-center cursor-pointer bg-primary hover:bg-accent text-on-primary py-1.5 px-2.5 rounded font-label text-label-sm transition-colors">
                      {busyKey === `hero-${idx}` ? "جاري الرفع..." : "تغيير الصورة"}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={Boolean(busyKey)}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleHeroUpload(idx, f);
                          e.target.value = "";
                        }}
                      />
                    </label>
                    {heroSlides.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setHeroSlides((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="px-2.5 py-1.5 rounded border border-error/40 text-error hover:bg-error-soft font-label text-label-sm"
                      >
                        حذف
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 3: Why Us */}
      {section === "why_us" && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <p className="font-body text-body-sm text-on-surface-secondary">
              بطاقات قسم «لماذا اللقطة؟» في الصفحة الرئيسية.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={Boolean(busyKey)}
                onClick={() =>
                  saveSettingsPatch(
                    { why_us_images_json: JSON.stringify(whyUs) },
                    "تم حفظ بطاقات «لماذا اللقطة؟»."
                  )
                }
                className="px-4 py-2 rounded bg-accent hover:bg-accent-hover text-on-accent font-label text-label-sm"
              >
                حفظ النصوص
              </button>
              <button
                type="button"
                disabled={Boolean(busyKey)}
                onClick={() => {
                  setWhyUs(DEFAULT_WHY_US);
                  saveSettingsPatch(
                    { why_us_images_json: JSON.stringify(DEFAULT_WHY_US) },
                    "تمت استعادة الصور الافتراضية."
                  );
                }}
                className="px-3 py-2 rounded border border-border text-on-surface-secondary font-label text-label-sm"
              >
                افتراضي
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {whyUs.map((item, idx) => (
              <div
                key={idx}
                className="bg-surface border border-border rounded-md overflow-hidden flex flex-col"
              >
                <img src={item.image} alt={item.title} className="w-full h-36 object-cover" />
                <div className="p-4 flex flex-col gap-2.5">
                  <input
                    type="text"
                    value={item.title}
                    onChange={(e) =>
                      setWhyUs((prev) =>
                        prev.map((w, i) => (i === idx ? { ...w, title: e.target.value } : w))
                      )
                    }
                    className="w-full border border-border rounded px-2.5 py-1.5 font-title text-body-sm"
                  />
                  <textarea
                    rows={2}
                    value={item.desc}
                    onChange={(e) =>
                      setWhyUs((prev) =>
                        prev.map((w, i) => (i === idx ? { ...w, desc: e.target.value } : w))
                      )
                    }
                    className="w-full border border-border rounded px-2.5 py-1.5 text-label-sm"
                  />
                  <label className="text-center cursor-pointer bg-primary hover:bg-accent text-on-primary py-2 rounded font-label text-label-sm transition-colors">
                    {busyKey === `why-${idx}` ? "جاري الرفع..." : "تغيير الصورة"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={Boolean(busyKey)}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleWhyUsUpload(idx, f);
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 4: Process Steps */}
      {section === "process" && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <p className="font-body text-body-sm text-on-surface-secondary">
              صور مراحل العمل الأربع في قسم «كيف نعمل؟».
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={Boolean(busyKey)}
                onClick={() =>
                  saveSettingsPatch(
                    { process_images_json: JSON.stringify(processSteps) },
                    "تم حفظ مراحل العمل بنجاح."
                  )
                }
                className="px-4 py-2 rounded bg-accent hover:bg-accent-hover text-on-accent font-label text-label-sm"
              >
                حفظ النصوص
              </button>
              <button
                type="button"
                disabled={Boolean(busyKey)}
                onClick={() => {
                  setProcessSteps(DEFAULT_PROCESS_STEPS);
                  saveSettingsPatch(
                    { process_images_json: JSON.stringify(DEFAULT_PROCESS_STEPS) },
                    "تمت استعادة الصور الافتراضية."
                  );
                }}
                className="px-3 py-2 rounded border border-border text-on-surface-secondary font-label text-label-sm"
              >
                افتراضي
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {processSteps.map((step, idx) => (
              <div
                key={step.num}
                className="bg-surface border border-border rounded-md overflow-hidden flex flex-col"
              >
                <img src={step.image} alt={step.title} className="w-full h-36 object-cover" />
                <div className="p-4 flex flex-col gap-2.5">
                  <span className="font-mono text-label-sm text-accent">المرحلة {step.num}</span>
                  <input
                    type="text"
                    value={step.title}
                    onChange={(e) =>
                      setProcessSteps((prev) =>
                        prev.map((p, i) => (i === idx ? { ...p, title: e.target.value } : p))
                      )
                    }
                    className="w-full border border-border rounded px-2.5 py-1.5 font-title text-body-sm"
                  />
                  <textarea
                    rows={2}
                    value={step.desc}
                    onChange={(e) =>
                      setProcessSteps((prev) =>
                        prev.map((p, i) => (i === idx ? { ...p, desc: e.target.value } : p))
                      )
                    }
                    className="w-full border border-border rounded px-2.5 py-1.5 text-label-sm"
                  />
                  <label className="text-center cursor-pointer bg-primary hover:bg-accent text-on-primary py-2 rounded font-label text-label-sm transition-colors">
                    {busyKey === `proc-${idx}` ? "جاري الرفع..." : "تغيير الصورة"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={Boolean(busyKey)}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleProcessUpload(idx, f);
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 5: Industries */}
      {section === "industries" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {industries.map((ind) => (
            <div
              key={ind.id}
              className="bg-surface border border-border rounded-md overflow-hidden flex flex-col"
            >
              <img
                src={ind.image_url || "/images/real-work/work-20.jpg"}
                alt={ind.name}
                className="w-full h-32 object-cover"
              />
              <div className="p-3.5 flex flex-col gap-2.5 flex-1 justify-between">
                <h3 className="font-title text-body-md text-primary">{ind.name}</h3>
                <label className="text-center cursor-pointer bg-primary hover:bg-accent text-on-primary py-1.5 px-3 rounded font-label text-label-sm transition-colors">
                  {busyKey === `ind-${ind.id}` ? "جاري الرفع..." : "تغيير صورة القطاع"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={Boolean(busyKey)}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleIndustryUpload(ind, f);
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
