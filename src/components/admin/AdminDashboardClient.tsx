"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type {
  AdminUser,
  BlogPost,
  ContactMessage,
  FaqItem,
  IndustryItem,
  PortfolioItem,
  QuoteRequest,
  ServiceItem,
  SiteSettings,
  TestimonialItem,
} from "@/lib/types";
import {
  MessagesPanel,
  QUOTE_STATUS_MAP,
  QuotesPanel,
} from "./QuotesAndMessages";
import {
  BlogManager,
  FaqsAndTestimonialsManager,
  PortfolioManager,
  ServicesManager,
} from "./ContentManagers";
import { SettingsPanel } from "./SettingsPanel";
import { SiteMediaManager } from "./SiteMediaManager";

type TabId =
  | "overview"
  | "quotes"
  | "messages"
  | "media"
  | "services"
  | "portfolio"
  | "blog"
  | "faqs"
  | "settings";

interface DashboardStats {
  totalQuotes: number;
  newQuotes: number;
  inProgressQuotes: number;
  completedQuotes: number;
  unreadMessages: number;
  totalMessages: number;
  totalServices: number;
  totalPortfolio: number;
  totalPosts: number;
  totalFaqs: number;
  recentQuotes: QuoteRequest[];
  recentMessages: ContactMessage[];
  byService: Array<{ service_type: string; count: number }>;
}

export function AdminDashboardClient({ user }: { user: AdminUser }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [quotes, setQuotes] = useState<QuoteRequest[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [industries, setIndustries] = useState<IndustryItem[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);

  const loadAll = useCallback(async () => {
    try {
      const [
        statsRes,
        quotesRes,
        msgRes,
        srvRes,
        portRes,
        blogRes,
        faqRes,
        testRes,
        indRes,
        setRes,
      ] = await Promise.all([
        fetch("/api/stats"),
        fetch("/api/quotes"),
        fetch("/api/messages"),
        fetch("/api/services?all=1"),
        fetch("/api/portfolio"),
        fetch("/api/blog?all=1"),
        fetch("/api/faqs?all=1"),
        fetch("/api/testimonials?all=1"),
        fetch("/api/industries?all=1"),
        fetch("/api/settings"),
      ]);

      if (statsRes.status === 401) {
        router.push("/admin/login");
        return;
      }

      const [
        statsData,
        quotesData,
        msgData,
        srvData,
        portData,
        blogData,
        faqData,
        testData,
        indData,
        setData,
      ] = await Promise.all([
        statsRes.json(),
        quotesRes.json(),
        msgRes.json(),
        srvRes.json(),
        portRes.json(),
        blogRes.json(),
        faqRes.json(),
        testRes.json(),
        indRes.json(),
        setRes.json(),
      ]);

      setStats(statsData);
      setQuotes(quotesData.quotes || []);
      setMessages(msgData.messages || []);
      setServices(srvData.services || []);
      setPortfolio(portData.items || []);
      setPosts(blogData.posts || []);
      setFaqs(faqData.faqs || []);
      setTestimonials(testData.testimonials || []);
      setIndustries(indData.industries || []);
      setSettings(setData.settings || null);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const navItems: Array<{
    id: TabId;
    label: string;
    icon: string;
    badge?: number;
  }> = [
    { id: "overview", label: "نظرة عامة", icon: "dashboard" },
    {
      id: "quotes",
      label: "طلبات عروض الأسعار",
      icon: "request_quote",
      badge: stats?.newQuotes || 0,
    },
    {
      id: "messages",
      label: "رسائل التواصل",
      icon: "mail",
      badge: stats?.unreadMessages || 0,
    },
    { id: "media", label: "صور الموقع", icon: "image" },
    { id: "services", label: "إدارة الخدمات", icon: "storefront" },
    { id: "portfolio", label: "معرض الأعمال", icon: "photo_library" },
    { id: "blog", label: "إدارة المدونة", icon: "article" },
    { id: "faqs", label: "الأسئلة والتقييمات", icon: "quiz" },
    { id: "settings", label: "إعدادات الموقع", icon: "settings" },
  ];

  const currentTitle = navItems.find((n) => n.id === activeTab)?.label || "لوحة التحكم";

  return (
    <div className="min-h-screen bg-surface-secondary flex flex-col lg:flex-row">
      {/* Desktop Deep Navy Sidebar */}
      <aside
        className={`${
          sidebarOpen ? "fixed inset-y-0 right-0 z-50 flex" : "hidden lg:flex"
        } w-64 shrink-0 bg-primary text-on-primary flex-col justify-between border-l border-primary-dark`}
      >
        <div className="flex flex-col">
          {/* Logo Header */}
          <div className="p-5 border-b border-primary-soft/15 flex items-center justify-between">
            <div className="bg-surface rounded p-2 inline-flex">
              <img
                src={settings?.site_logo_url || "/images/logo.png"}
                alt="شعار اللقطة"
                className="h-9 w-auto object-contain"
              />
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-primary-soft hover:text-on-primary"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>

          {/* Nav Menu */}
          <nav className="p-3 flex flex-col gap-1">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded font-label text-label-md transition-colors ${
                    isActive
                      ? "bg-accent text-on-accent"
                      : "text-primary-soft hover:bg-primary-dark hover:text-on-primary"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={`font-mono text-label-sm px-2 py-0.5 rounded tabular-nums ${
                        isActive
                          ? "bg-surface text-accent"
                          : "bg-accent text-on-accent"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-primary-soft/15 flex flex-col gap-2">
          <Link
            href="/"
            target="_blank"
            className="w-full flex items-center justify-center gap-2 bg-primary-dark hover:bg-surface/10 text-primary-soft py-2 rounded font-label text-label-sm transition-colors"
          >
            <span className="material-symbols-outlined text-body-md">open_in_new</span>
            <span>معاينة الموقع المباشر</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 border border-primary-soft/20 hover:bg-accent hover:border-accent text-on-primary py-2 rounded font-label text-label-sm transition-colors"
          >
            <span className="material-symbols-outlined text-body-md">logout</span>
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top White Admin Bar */}
        <header className="sticky top-0 z-30 bg-surface border-b border-border h-16 px-4 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden w-9 h-9 rounded border border-border flex items-center justify-center text-primary"
            >
              <span className="material-symbols-outlined">menu</span>
            </button>
            <div>
              <h1 className="font-headline text-title-lg lg:text-headline-sm text-primary">
                {currentTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={loadAll}
              title="تحديث البيانات"
              className="inline-flex items-center gap-1.5 bg-surface-secondary hover:bg-border border border-border text-primary px-3 py-1.5 rounded font-label text-label-sm transition-colors"
            >
              <span className="material-symbols-outlined text-body-md">refresh</span>
              <span className="hidden sm:inline">تحديث</span>
            </button>
            <div className="flex items-center gap-2.5 border-r border-border pr-4">
              <div className="w-9 h-9 rounded bg-primary text-on-primary flex items-center justify-center font-title text-label-md">
                {user.full_name.slice(0, 1)}
              </div>
              <div className="hidden sm:block">
                <p className="font-label text-label-md text-primary leading-tight">
                  {user.full_name}
                </p>
                <p className="font-mono text-label-sm text-on-surface-secondary leading-tight">
                  @{user.username}
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Body */}
        <main className="flex-1 p-4 lg:p-8 max-w-[1400px] w-full mx-auto">
          {loading ? (
            <div className="bg-surface border border-border rounded-md p-12 text-center text-on-surface-secondary">
              جاري تحميل بيانات لوحة التحكم...
            </div>
          ) : (
            <>
              {activeTab === "overview" && stats && (
                <div className="flex flex-col gap-6">
                  {/* KPI Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    <div className="bg-surface border border-border rounded-md p-5 flex items-center justify-between">
                      <div>
                        <span className="font-label text-label-md text-on-surface-secondary">
                          طلبات عروض أسعار جديدة
                        </span>
                        <p className="font-mono text-display-lg-mobile font-bold text-accent tabular-nums mt-1">
                          {stats.newQuotes}
                        </p>
                        <span className="font-body text-label-sm text-on-surface-secondary">
                          من إجمالي {stats.totalQuotes} طلب
                        </span>
                      </div>
                      <div className="w-12 h-12 rounded bg-accent-soft text-accent flex items-center justify-center">
                        <span className="material-symbols-outlined text-headline-sm">
                          request_quote
                        </span>
                      </div>
                    </div>

                    <div className="bg-surface border border-border rounded-md p-5 flex items-center justify-between">
                      <div>
                        <span className="font-label text-label-md text-on-surface-secondary">
                          رسائل تواصل غير مقروءة
                        </span>
                        <p className="font-mono text-display-lg-mobile font-bold text-primary tabular-nums mt-1">
                          {stats.unreadMessages}
                        </p>
                        <span className="font-body text-label-sm text-on-surface-secondary">
                          من إجمالي {stats.totalMessages} رسالة
                        </span>
                      </div>
                      <div className="w-12 h-12 rounded bg-primary-soft text-primary flex items-center justify-center">
                        <span className="material-symbols-outlined text-headline-sm">mail</span>
                      </div>
                    </div>

                    <div className="bg-surface border border-border rounded-md p-5 flex items-center justify-between">
                      <div>
                        <span className="font-label text-label-md text-on-surface-secondary">
                          مشاريع قيد المتابعة والتنفيذ
                        </span>
                        <p className="font-mono text-display-lg-mobile font-bold text-warning tabular-nums mt-1">
                          {stats.inProgressQuotes}
                        </p>
                        <span className="font-body text-label-sm text-on-surface-secondary">
                          مكتمل: {stats.completedQuotes}
                        </span>
                      </div>
                      <div className="w-12 h-12 rounded bg-warning-soft text-warning flex items-center justify-center">
                        <span className="material-symbols-outlined text-headline-sm">
                          engineering
                        </span>
                      </div>
                    </div>

                    <div className="bg-surface border border-border rounded-md p-5 flex items-center justify-between">
                      <div>
                        <span className="font-label text-label-md text-on-surface-secondary">
                          محتوى الموقع النشط
                        </span>
                        <p className="font-mono text-display-lg-mobile font-bold text-success tabular-nums mt-1">
                          {stats.totalServices + stats.totalPortfolio + stats.totalPosts}
                        </p>
                        <span className="font-body text-label-sm text-on-surface-secondary">
                          {stats.totalServices} خدمة • {stats.totalPortfolio} عمل • {stats.totalPosts} مقال
                        </span>
                      </div>
                      <div className="w-12 h-12 rounded bg-success-soft text-success flex items-center justify-center">
                        <span className="material-symbols-outlined text-headline-sm">
                          inventory_2
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Two-Column Overview Details */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Recent Quotes */}
                    <div className="lg:col-span-8 bg-surface border border-border rounded-md p-6 flex flex-col gap-4">
                      <div className="flex items-center justify-between pb-3 border-b border-border">
                        <h2 className="font-title text-title-lg text-primary">
                          أحدث طلبات عروض الأسعار
                        </h2>
                        <button
                          type="button"
                          onClick={() => setActiveTab("quotes")}
                          className="font-label text-label-md text-accent hover:underline"
                        >
                          عرض الكل
                        </button>
                      </div>

                      {stats.recentQuotes.length === 0 ? (
                        <p className="text-center py-8 text-body-sm text-on-surface-secondary">
                          لم يتم استقبال طلبات عروض أسعار بعد. أي طلب يرسله الزوار سيظهر هنا فورًا.
                        </p>
                      ) : (
                        <div className="divide-y divide-border">
                          {stats.recentQuotes.map((q) => {
                            const st = QUOTE_STATUS_MAP[q.status] || QUOTE_STATUS_MAP.new;
                            return (
                              <div
                                key={q.id}
                                className="py-3 flex flex-wrap items-center justify-between gap-3"
                              >
                                <div>
                                  <p className="font-title text-title-md text-primary">
                                    {q.full_name}{" "}
                                    <span className="font-body text-label-sm text-on-surface-secondary">
                                      — {q.service_type}
                                    </span>
                                  </p>
                                  <p className="font-body text-label-sm text-on-surface-secondary">
                                    {q.location} •{" "}
                                    <span dir="ltr" className="font-mono">
                                      {q.phone}
                                    </span>
                                  </p>
                                </div>
                                <span
                                  className={`px-2.5 py-1 rounded border text-label-sm font-label ${st.badge}`}
                                >
                                  {st.label}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Requests by Service Breakdown */}
                    <div className="lg:col-span-4 bg-surface border border-border rounded-md p-6 flex flex-col gap-4">
                      <h2 className="font-title text-title-lg text-primary pb-3 border-b border-border">
                        الطلبات حسب الخدمة
                      </h2>
                      {stats.byService.length === 0 ? (
                        <p className="text-body-sm text-on-surface-secondary py-6 text-center">
                          لا توجد بيانات طلبات بعد
                        </p>
                      ) : (
                        <div className="flex flex-col gap-3">
                          {stats.byService.map((row) => {
                            const pct =
                              stats.totalQuotes > 0
                                ? Math.round((row.count / stats.totalQuotes) * 100)
                                : 0;
                            return (
                              <div key={row.service_type} className="flex flex-col gap-1">
                                <div className="flex justify-between text-body-sm">
                                  <span className="text-primary font-label">
                                    {row.service_type}
                                  </span>
                                  <span className="font-mono text-on-surface-secondary tabular-nums">
                                    {row.count} ({pct}%)
                                  </span>
                                </div>
                                <div className="h-2 rounded-sm bg-surface-secondary overflow-hidden border border-border">
                                  <div
                                    className="h-full bg-primary"
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      <div className="mt-auto pt-4 border-t border-border flex flex-col gap-2">
                        <span className="font-label text-label-md text-primary">إجراءات سريعة</span>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setActiveTab("portfolio")}
                            className="bg-surface-secondary hover:bg-border border border-border rounded py-2 text-label-sm font-label text-primary"
                          >
                            + إضافة عمل
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveTab("blog")}
                            className="bg-surface-secondary hover:bg-border border border-border rounded py-2 text-label-sm font-label text-primary"
                          >
                            + مقال جديد
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "quotes" && <QuotesPanel quotes={quotes} onRefresh={loadAll} />}
              {activeTab === "messages" && (
                <MessagesPanel messages={messages} onRefresh={loadAll} />
              )}
              {activeTab === "media" && settings && (
                <SiteMediaManager
                  settings={settings}
                  industries={industries}
                  onRefresh={loadAll}
                  onJumpTab={(t) => setActiveTab(t)}
                />
              )}
              {activeTab === "services" && (
                <ServicesManager services={services} onRefresh={loadAll} />
              )}
              {activeTab === "portfolio" && (
                <PortfolioManager items={portfolio} onRefresh={loadAll} />
              )}
              {activeTab === "blog" && <BlogManager posts={posts} onRefresh={loadAll} />}
              {activeTab === "faqs" && (
                <FaqsAndTestimonialsManager
                  faqs={faqs}
                  testimonials={testimonials}
                  settings={settings}
                  onRefresh={loadAll}
                />
              )}
              {activeTab === "settings" && settings && (
                <SettingsPanel settings={settings} onRefresh={loadAll} />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
