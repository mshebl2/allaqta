"use client";

import Link from "next/link";
import { useState } from "react";
import type { PortfolioItem } from "@/lib/types";

const CATEGORIES = [
  { id: "all", label: "جميع الأعمال" },
  { id: "channel", label: "الحروف البارزة" },
  { id: "signs", label: "لوحات المحلات" },
  { id: "cladding", label: "الكلادنج" },
  { id: "fencing", label: "تسوير المشاريع" },
  { id: "printing", label: "الطباعة والاستيكرات" },
  { id: "decor", label: "الديكورات" },
];

export function PortfolioCatalog({ items }: { items: PortfolioItem[] }) {
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(9);

  const filtered = items.filter((item) => {
    const matchesCat = category === "all" || item.category === category;
    const q = query.trim().toLowerCase();
    const matchesQ =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.category_label.toLowerCase().includes(q) ||
      item.materials.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q);
    return matchesCat && matchesQ;
  });

  const shown = filtered.slice(0, limit);

  return (
    <section className="py-section-md bg-surface">
      <div className="max-w-[1280px] mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`px-4 py-2 rounded font-label text-label-md transition-colors ${
                  category === cat.id
                    ? "bg-primary text-on-primary"
                    : "bg-surface-secondary hover:bg-border text-primary"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-64">
            <span
              className="material-symbols-outlined absolute right-3 top-2.5 text-on-surface-secondary"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث عن نوع واجهة..."
              className="w-full rounded bg-surface-secondary border border-border pr-10 pl-3 py-2 text-body-sm focus:bg-surface focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>
        </div>

        {shown.length === 0 ? (
          <div className="bg-surface-secondary border border-border rounded-md p-10 text-center">
            <p className="font-title text-title-md text-primary">
              لا توجد نماذج مطابقة للبحث الحالي
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory("all");
                setQuery("");
              }}
              className="mt-4 bg-primary text-on-primary px-5 py-2 rounded font-label text-label-md"
            >
              عرض جميع الأعمال
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {shown.map((item, idx) => {
              const spanClass = idx < 2 && category === "all" && !query ? "md:col-span-6 h-80" : "md:col-span-4 h-72";
              return (
                <Link
                  key={item.id}
                  href={`/portfolio/${item.slug}`}
                  className={`${spanClass} group relative rounded-md overflow-hidden border border-border block`}
                >
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-surface-enter absolute inset-0 bg-gradient-to-t from-primary-dark/95 via-primary/45 to-transparent md:bg-primary/85 p-5 sm:p-6 flex flex-col justify-end text-on-primary">
                    <span className="font-label text-label-sm text-accent bg-surface px-2.5 py-1 rounded self-start mb-2">
                      {item.category_label}
                    </span>
                    <h2 className="font-title text-title-lg">{item.title}</h2>
                    {item.materials && (
                      <p className="font-body text-body-sm text-primary-soft mt-1">
                        {item.materials}
                      </p>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        <div className="mt-10 flex flex-col items-center gap-3">
          {filtered.length > limit && (
            <button
              type="button"
              onClick={() => setLimit((l) => l + 6)}
              className="bg-surface-secondary hover:bg-border text-primary border border-border px-6 py-3 rounded font-label text-label-lg transition-colors"
            >
              عرض المزيد من النماذج
            </button>
          )}
          <p className="font-body text-label-sm text-on-surface-secondary">
            * لقطات واقعية من مشاريع اللقطة المنفذة في جدة والمملكة.
          </p>
        </div>
      </div>
    </section>
  );
}
